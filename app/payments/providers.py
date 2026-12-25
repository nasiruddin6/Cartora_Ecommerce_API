"""Payment providers. Add a new one by subclassing PaymentProvider and listing it in PROVIDERS."""

import hashlib
import hmac
import json
from decimal import Decimal, InvalidOperation

from django.conf import settings
from django.urls import reverse
from rest_framework.exceptions import ValidationError


class GatewayResult:
    def __init__(self, reference, succeeded, amount, currency, transaction_id='', reason='', payload=None):
        self.reference = reference
        self.succeeded = succeeded
        self.amount = amount
        self.currency = currency
        self.transaction_id = transaction_id
        self.reason = reason
        self.payload = payload or {}


class PaymentProvider:
    code = ''
    label = ''
    description = ''
    confirms_order_on_start = False  # cash on delivery confirms the order before money arrives
    has_webhook = False

    def is_available(self):
        return True

    def start(self, payment, request):
        """Return what the client needs to continue the payment."""
        raise NotImplementedError

    def parse_webhook(self, request):
        """Check the provider's signature and read the result. Raise ValidationError if it is not genuine."""
        raise NotImplementedError


class CashOnDelivery(PaymentProvider):
    code = 'cod'
    label = 'Cash on delivery'
    description = 'Pay in cash when the order arrives or when you pick it up. An admin records the payment.'
    confirms_order_on_start = True

    def start(self, payment, request):
        return {'message': 'Your order is confirmed. Pay in cash when you receive it.'}


class SandboxGateway(PaymentProvider):
    """A development gateway. It behaves like a real one: the payment succeeds only when a webhook
    signed with PAYMENT_SANDBOX_SECRET (HMAC-SHA256 of the raw body) says so."""

    code = 'sandbox'
    label = 'Sandbox card gateway (development)'
    description = 'For testing. Send a signed webhook to finish the payment; no real money moves.'
    has_webhook = True
    header = 'HTTP_X_CARTORA_SIGNATURE'

    def is_available(self):
        return bool(settings.PAYMENT_SANDBOX_SECRET)

    def start(self, payment, request):
        url = request.build_absolute_uri(reverse('payment-webhook', args=[self.code]))
        return {
            'reference': payment.reference,
            'amount': str(payment.amount),
            'currency': payment.currency,
            'webhook_url': url,
            'message': (
                'POST JSON {"reference", "status": "succeeded" or "failed", "amount", "currency", "transaction_id"} '
                'to webhook_url with header X-Cartora-Signature: hex HMAC-SHA256 of the body using '
                'PAYMENT_SANDBOX_SECRET.'
            ),
        }

    @staticmethod
    def sign(body: bytes):
        return hmac.new(settings.PAYMENT_SANDBOX_SECRET.encode(), body, hashlib.sha256).hexdigest()

    def parse_webhook(self, request):
        if not self.is_available():
            raise ValidationError({'detail': 'The sandbox gateway is not configured.'})
        body = request.body
        signature = request.META.get(self.header, '')
        if not hmac.compare_digest(signature, self.sign(body)):
            raise ValidationError({'detail': 'The signature does not match.'})
        try:
            data = json.loads(body)
            amount = Decimal(str(data['amount']))
            return GatewayResult(
                reference=str(data['reference']),
                succeeded=data['status'] == 'succeeded',
                amount=amount,
                currency=str(data['currency']).upper(),
                transaction_id=str(data.get('transaction_id', '')),
                reason=str(data.get('reason', '')),
                payload=data,
            )
        except (ValueError, KeyError, TypeError, InvalidOperation):
            raise ValidationError({'detail': 'The webhook body is not valid.'}) from None


PROVIDERS = {provider.code: provider for provider in (CashOnDelivery(), SandboxGateway())}


def get_provider(code):
    provider = PROVIDERS.get(code)
    if provider is None or not provider.is_available():
        raise ValidationError({'provider': [f'"{code}" is not an available payment method.']})
    return provider
