from django.conf import settings
from django.db import transaction
from django.utils import timezone
from rest_framework.exceptions import ValidationError

from app.orders.models import Order

from .models import Payment
from .providers import get_provider


@transaction.atomic
def start_payment(order, provider_code, request):
    order = Order.objects.select_for_update().get(pk=order.pk)
    provider = get_provider(provider_code)
    if order.status != Order.Status.PENDING_PAYMENT or order.payment_status != Order.PaymentStatus.UNPAID:
        raise ValidationError({'order': ['This order does not need a payment.']})

    order.payments.filter(status=Payment.Status.PENDING).update(status=Payment.Status.CANCELLED)
    payment = Payment.objects.create(order=order, provider=provider.code, amount=order.total, currency=settings.PAYMENT_CURRENCY)
    if provider.confirms_order_on_start:
        order.status = Order.Status.CONFIRMED
        order.save(update_fields=['status', 'updated_at'])
    return payment, provider.start(payment, request)


def _mark_paid(payment, transaction_id='', payload=None):
    payment.status = Payment.Status.SUCCEEDED
    payment.provider_transaction_id = transaction_id or payment.provider_transaction_id
    payment.payload = payload or payment.payload
    payment.verified_at = timezone.now()
    payment.save()

    order = payment.order
    if order.status == Order.Status.CANCELLED:
        order.payment_status = Order.PaymentStatus.REFUND_PENDING  # money arrived after the order was cancelled
    else:
        order.payment_status = Order.PaymentStatus.PAID
        if order.status == Order.Status.PENDING_PAYMENT:
            order.status = Order.Status.CONFIRMED
    order.save(update_fields=['status', 'payment_status', 'updated_at'])


def _mark_failed(payment, reason, payload):
    payment.status = Payment.Status.FAILED
    payment.failure_reason = reason
    payment.payload = payload
    payment.save()
    return payment


@transaction.atomic
def apply_gateway_result(provider_code, result):
    """Apply a verified webhook. Safe to receive the same webhook twice."""
    payment = (
        Payment.objects.select_for_update().select_related('order').filter(reference=result.reference, provider=provider_code).first()
    )
    if payment is None:
        raise ValidationError({'detail': 'Unknown payment reference.'})
    if payment.status == Payment.Status.SUCCEEDED:
        return payment
    if payment.status != Payment.Status.PENDING:
        raise ValidationError({'detail': f'This payment is {payment.status}.'})

    # Record a failure instead of raising, so the failed state is saved (raising would roll it back).
    if result.amount != payment.amount or result.currency != payment.currency:
        return _mark_failed(payment, 'The paid amount or currency does not match the order.', result.payload)
    if not result.succeeded:
        return _mark_failed(payment, result.reason or 'The provider declined the payment.', result.payload)

    _mark_paid(payment, result.transaction_id, result.payload)
    return payment


@transaction.atomic
def confirm_cash(payment):
    payment = Payment.objects.select_for_update().select_related('order').get(pk=payment.pk)
    if payment.provider != 'cod' or payment.status != Payment.Status.PENDING:
        raise ValidationError({'detail': 'Only a pending cash on delivery payment can be confirmed.'})
    if payment.order.status == Order.Status.CANCELLED:
        raise ValidationError({'detail': 'This order was cancelled.'})
    _mark_paid(payment, payload={'confirmed_by': 'admin'})
    return payment


@transaction.atomic
def record_refund(payment):
    """Record a refund that was made through the provider. It does not move money itself."""
    payment = Payment.objects.select_for_update().select_related('order').get(pk=payment.pk)
    if payment.status != Payment.Status.SUCCEEDED:
        raise ValidationError({'detail': 'Only a succeeded payment can be refunded.'})
    payment.status = Payment.Status.REFUNDED
    payment.save(update_fields=['status', 'updated_at'])
    payment.order.payment_status = Order.PaymentStatus.REFUNDED
    payment.order.save(update_fields=['payment_status', 'updated_at'])
    return payment
