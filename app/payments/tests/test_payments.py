import json

from django.test import override_settings
from django.urls import reverse

from app.cart.models import Cart, CartItem
from app.core.testing import APITestCase, make_product
from app.orders.models import Order
from app.payments.models import Payment
from app.payments.providers import SandboxGateway

SECRET = 'test-sandbox-secret'
ADDRESS = {'full_name': 'Amina Rahman', 'phone': '+8801711111111', 'address_line': '12 Road 4', 'city': 'Dhaka'}


@override_settings(PAYMENT_SANDBOX_SECRET=SECRET, PAYMENT_CURRENCY='USD')
class PaymentTests(APITestCase):
    def setUp(self):
        super().setUp()
        self.product = make_product(self.make_vendor(), price='20.00', stock=5)
        self.buyer = self.make_user()
        Cart.objects.create(user=self.buyer)
        CartItem.objects.create(cart=self.buyer.cart, product=self.product, quantity=1)
        self.auth(self.buyer)
        self.number = self.client.post(reverse('order-checkout'), ADDRESS, format='json').json()['order_number']

    def order(self):
        return Order.objects.get(order_number=self.number)

    def start(self, provider):
        return self.client.post(reverse('payment-start'), {'order_number': self.number, 'provider': provider}, format='json')

    def webhook(self, body, signature=None):
        raw = json.dumps(body).encode()
        signature = signature if signature is not None else SandboxGateway.sign(raw)
        return self.client.post(
            reverse('payment-webhook', args=['sandbox']), raw, content_type='application/json', HTTP_X_CARTORA_SIGNATURE=signature
        )

    def paid_body(self, reference, **extra):
        return {'reference': reference, 'status': 'succeeded', 'amount': '25.00', 'currency': 'USD', 'transaction_id': 'tx_1', **extra}

    def test_providers_list(self):
        codes = [p['code'] for p in self.client.get(reverse('payment-providers')).json()]
        self.assertEqual(codes, ['cod', 'sandbox'])
        with override_settings(PAYMENT_SANDBOX_SECRET=''):
            codes = [p['code'] for p in self.client.get(reverse('payment-providers')).json()]
            self.assertEqual(codes, ['cod'])
            self.assertEqual(self.start('sandbox').status_code, 400)

    def test_cash_on_delivery_confirms_the_order_but_not_the_payment(self):
        response = self.start('cod')
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.json()['payment']['status'], 'pending')
        self.assertEqual((self.order().status, self.order().payment_status), ('confirmed', 'unpaid'))

        payment_id = response.json()['payment']['id']
        self.assertEqual(self.client.post(reverse('payment-confirm-cash', args=[payment_id])).status_code, 403)
        self.auth(self.make_admin())
        response = self.client.post(reverse('payment-confirm-cash', args=[payment_id]))
        self.assertEqual(response.status_code, 200)
        self.assertEqual(self.order().payment_status, 'paid')

    def test_sandbox_payment_succeeds_only_with_a_valid_signature(self):
        reference = self.start('sandbox').json()['payment']['reference']
        self.assertEqual(self.order().status, 'pending_payment')

        bad = self.webhook(self.paid_body(reference), signature='forged')
        self.assertEqual(bad.status_code, 400)
        self.assertEqual(self.order().payment_status, 'unpaid')

        good = self.webhook(self.paid_body(reference))
        self.assertEqual(good.status_code, 200)
        self.assertEqual((self.order().status, self.order().payment_status), ('confirmed', 'paid'))
        payment = Payment.objects.get(reference=reference)
        self.assertEqual((payment.status, payment.provider_transaction_id), ('succeeded', 'tx_1'))
        self.assertIsNotNone(payment.verified_at)

        again = self.webhook(self.paid_body(reference))  # providers resend webhooks
        self.assertEqual((again.status_code, again.json()['status']), (200, 'succeeded'))

    def test_wrong_amount_fails_the_payment(self):
        reference = self.start('sandbox').json()['payment']['reference']
        response = self.webhook(self.paid_body(reference, amount='1.00'))
        self.assertEqual((response.status_code, response.json()['status']), (200, 'failed'))
        payment = Payment.objects.get(reference=reference)
        self.assertEqual((payment.status, payment.failure_reason), ('failed', 'The paid amount or currency does not match the order.'))
        self.assertEqual(self.order().payment_status, 'unpaid')

    def test_declined_payment_leaves_the_order_waiting(self):
        reference = self.start('sandbox').json()['payment']['reference']
        self.webhook(self.paid_body(reference, status='failed', reason='Card declined'))
        payment = Payment.objects.get(reference=reference)
        self.assertEqual((payment.status, payment.failure_reason), ('failed', 'Card declined'))
        self.assertEqual(self.order().status, 'pending_payment')
        self.assertEqual(self.start('sandbox').status_code, 201)  # they can try again

    def test_money_after_cancellation_is_flagged_for_refund(self):
        reference = self.start('sandbox').json()['payment']['reference']
        Payment.objects.filter(reference=reference).update(status='pending')
        order = self.order()
        order.status = Order.Status.CANCELLED
        order.save()
        self.webhook(self.paid_body(reference))
        self.assertEqual(self.order().payment_status, 'refund_pending')

    def test_cannot_pay_for_someone_elses_order(self):
        self.auth(self.make_user('other@example.com'))
        self.assertEqual(self.start('cod').status_code, 400)

    def test_paid_order_needs_no_second_payment_and_refund_is_recorded(self):
        reference = self.start('sandbox').json()['payment']['reference']
        self.webhook(self.paid_body(reference))
        self.assertEqual(self.start('cod').status_code, 400)
        payment = Payment.objects.get(reference=reference)
        self.auth(self.make_admin())
        self.assertEqual(self.client.post(reverse('payment-refund', args=[payment.pk])).json()['status'], 'refunded')
        self.assertEqual(self.order().payment_status, 'refunded')

    def test_users_see_only_their_payments(self):
        self.start('cod')
        self.assertEqual(len(self.client.get(reverse('payment-list')).json()), 1)
        self.auth(self.make_user('other@example.com'))
        self.assertEqual(self.client.get(reverse('payment-list')).json(), [])
