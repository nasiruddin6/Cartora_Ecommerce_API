"""Placing, cancelling and updating orders. Stock changes happen inside database transactions."""

from decimal import Decimal

from django.conf import settings
from django.db import transaction
from django.db.models import F
from django.utils import timezone
from rest_framework.exceptions import ValidationError

from app.cart.models import Cart
from app.products.models import Product, ProductVariant

from .models import Order, OrderItem

ACTIVE_ITEM = [OrderItem.Status.PENDING, OrderItem.Status.PROCESSING, OrderItem.Status.SHIPPED, OrderItem.Status.DELIVERED]
VENDOR_STEPS = {
    OrderItem.Status.PENDING: {OrderItem.Status.PROCESSING, OrderItem.Status.CANCELLED},
    OrderItem.Status.PROCESSING: {OrderItem.Status.SHIPPED, OrderItem.Status.CANCELLED},
    OrderItem.Status.SHIPPED: {OrderItem.Status.DELIVERED},
}


def shipping_fee(subtotal, delivery_method):
    if delivery_method == Order.Delivery.PICKUP or subtotal >= Decimal(settings.FREE_SHIPPING_OVER):
        return Decimal('0.00')
    return Decimal(settings.SHIPPING_FEE)


@transaction.atomic
def place_order(user, details):
    """Turn the user's cart into an order: check stock, take it, copy prices and clear the cart."""
    cart = Cart.objects.filter(user=user).first()
    items = list(cart.items.order_by('id')) if cart else []
    if not items:
        raise ValidationError({'detail': 'Your cart is empty.'})

    # Lock the rows we are about to change so two checkouts cannot sell the same unit.
    products = Product.objects.select_for_update().select_related('vendor', 'category').in_bulk([i.product_id for i in items])
    variants = ProductVariant.objects.select_for_update().in_bulk([i.variant_id for i in items if i.variant_id])
    has_variants = set(
        ProductVariant.objects.filter(product_id__in=products, is_active=True).values_list('product_id', flat=True)
    )

    problems, lines = [], []
    for item in items:
        product = products[item.product_id]
        variant = variants.get(item.variant_id)
        if not (product.is_active and product.vendor.is_approved and product.category.is_active):
            problems.append(f'{product.name} is no longer available.')
            continue
        if product.pk in has_variants and variant is None:
            problems.append(f'Choose an option (such as a size) for {product.name}.')
            continue
        if variant is not None and not variant.is_active:
            problems.append(f'{product.name} ({variant.label}) is no longer available.')
            continue
        stock = variant.stock if variant else product.stock
        if item.quantity > stock:
            left = f'only {stock} left' if stock else 'out of stock'
            problems.append(f'{product.name}{f" ({variant.label})" if variant else ""}: {left}.')
            continue
        price = variant.sale_price if variant else product.sale_price()
        lines.append((item, product, variant, price))
    if problems:
        raise ValidationError({'cart': problems})

    subtotal = sum((price * item.quantity for item, _, _, price in lines), Decimal('0.00'))
    fee = shipping_fee(subtotal, details.get('delivery_method', Order.Delivery.DELIVERY))
    order = Order.objects.create(user=user, subtotal=subtotal, shipping_fee=fee, total=subtotal + fee, **details)

    for item, product, variant, price in lines:
        if variant:
            ProductVariant.objects.filter(pk=variant.pk).update(stock=F('stock') - item.quantity)
        else:
            Product.objects.filter(pk=product.pk).update(stock=F('stock') - item.quantity)
        OrderItem.objects.create(
            order=order,
            product=product,
            variant=variant,
            vendor=product.vendor,
            product_name=product.name,
            sku=variant.sku if variant else product.sku,
            variant_options=variant.options if variant else {},
            unit_price=price,
            quantity=item.quantity,
            line_total=price * item.quantity,
        )
    cart.items.all().delete()
    return order


def _restore_stock(item):
    if item.variant_id:
        ProductVariant.objects.filter(pk=item.variant_id).update(stock=F('stock') + item.quantity)
    elif item.product_id:
        Product.objects.filter(pk=item.product_id).update(stock=F('stock') + item.quantity)


def _cancel_open_payments(order):
    from app.payments.models import Payment

    order.payments.filter(status=Payment.Status.PENDING).update(status=Payment.Status.CANCELLED)


@transaction.atomic
def cancel_order(order, reason=''):
    order = Order.objects.select_for_update().get(pk=order.pk)
    if order.status not in (Order.Status.PENDING_PAYMENT, Order.Status.CONFIRMED):
        raise ValidationError({'detail': 'This order can no longer be cancelled.'})
    if order.items.filter(status__in=[OrderItem.Status.SHIPPED, OrderItem.Status.DELIVERED]).exists():
        raise ValidationError({'detail': 'Part of this order has shipped, so it can no longer be cancelled.'})
    for item in order.items.exclude(status=OrderItem.Status.CANCELLED):
        _restore_stock(item)
    order.items.update(status=OrderItem.Status.CANCELLED)
    _mark_cancelled(order, reason)
    return order


def _mark_cancelled(order, reason=''):
    order.status = Order.Status.CANCELLED
    order.cancel_reason = reason
    order.cancelled_at = timezone.now()
    if order.payment_status == Order.PaymentStatus.PAID:
        order.payment_status = Order.PaymentStatus.REFUND_PENDING
    order.save(update_fields=['status', 'cancel_reason', 'cancelled_at', 'payment_status', 'updated_at'])
    _cancel_open_payments(order)


def refresh_order_status(order):
    """Work out the order's status from its items after a vendor changes one."""
    statuses = set(order.items.values_list('status', flat=True))
    active = statuses - {OrderItem.Status.CANCELLED}
    if not active:
        _mark_cancelled(order, 'Every item was cancelled by the vendor.')
        return
    if active == {OrderItem.Status.DELIVERED}:
        order.status = Order.Status.DELIVERED
    elif active & {OrderItem.Status.SHIPPED, OrderItem.Status.DELIVERED}:
        order.status = Order.Status.SHIPPED
    elif OrderItem.Status.PROCESSING in active:
        order.status = Order.Status.PROCESSING
    else:
        order.status = Order.Status.CONFIRMED
    order.save(update_fields=['status', 'updated_at'])


@transaction.atomic
def vendor_update_item(item, new_status):
    item = OrderItem.objects.select_for_update().select_related('order').get(pk=item.pk)
    if item.order.status in (Order.Status.PENDING_PAYMENT, Order.Status.CANCELLED):
        raise ValidationError({'status': ['This order is not confirmed yet, or it was cancelled.']})
    allowed = VENDOR_STEPS.get(item.status, set())
    if new_status not in allowed:
        nexts = ', '.join(sorted(allowed)) or 'nothing'
        raise ValidationError({'status': [f'An item that is {item.status} can move to: {nexts}.']})
    if new_status == OrderItem.Status.CANCELLED:
        _restore_stock(item)
    item.status = new_status
    item.save(update_fields=['status', 'updated_at'])
    refresh_order_status(item.order)
    return item
