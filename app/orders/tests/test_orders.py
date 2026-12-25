from decimal import Decimal

from django.urls import reverse

from app.cart.models import Cart, CartItem
from app.core.testing import APITestCase, make_category, make_product
from app.orders.models import Order, OrderItem

ADDRESS = {'full_name': 'Amina Rahman', 'phone': '+8801711111111', 'address_line': '12 Road 4', 'city': 'Dhaka'}


class CheckoutTests(APITestCase):
    def setUp(self):
        super().setUp()
        self.vendor = self.make_vendor()
        category = make_category('Shirts')
        self.shirt = make_product(self.vendor, category, 'Shirt', '30.00', variants=[({'Size': 'M'}, 3)])
        self.cap = make_product(self.vendor, category, 'Cap', '10.00', stock=5)
        self.variant = self.shirt.variants.get()
        self.user = self.make_user()
        self.auth(self.user)

    def fill_cart(self, shirts=2, caps=1):
        cart, _ = Cart.objects.get_or_create(user=self.user)
        CartItem.objects.create(cart=cart, product=self.shirt, variant=self.variant, quantity=shirts)
        CartItem.objects.create(cart=cart, product=self.cap, quantity=caps)

    def checkout(self, **extra):
        return self.client.post(reverse('order-checkout'), {**ADDRESS, **extra}, format='json')

    def test_checkout_takes_stock_copies_prices_and_clears_cart(self):
        self.fill_cart()
        response = self.checkout()
        self.assertEqual(response.status_code, 201, response.json())
        body = response.json()
        self.assertTrue(body['order_number'].startswith('CRT-'))
        self.assertEqual((body['status'], body['payment_status']), ('pending_payment', 'unpaid'))
        self.assertEqual((body['subtotal'], body['shipping_fee'], body['total']), ('70.00', '5.00', '75.00'))
        self.assertEqual(body['items'][0]['variant_options'], {'Size': 'M'})
        self.variant.refresh_from_db()
        self.cap.refresh_from_db()
        self.assertEqual((self.variant.stock, self.cap.stock), (1, 4))
        self.assertFalse(CartItem.objects.exists())

    def test_free_shipping_over_the_limit_and_for_pickup(self):
        self.fill_cart(shirts=3, caps=2)  # 110.00
        self.assertEqual(self.checkout().json()['shipping_fee'], '0.00')
        cart = Cart.objects.get(user=self.user)
        CartItem.objects.create(cart=cart, product=self.cap, quantity=1)
        response = self.client.post(reverse('order-checkout'), {'full_name': 'A', 'phone': '+8801711111111', 'delivery_method': 'pickup'}, format='json')
        self.assertEqual(response.status_code, 201, response.json())
        self.assertEqual(response.json()['shipping_fee'], '0.00')

    def test_delivery_needs_an_address(self):
        self.fill_cart()
        response = self.client.post(reverse('order-checkout'), {'full_name': 'A', 'phone': '+8801711111111'}, format='json')
        self.assertEqual(response.status_code, 400)
        self.assertEqual(set(self.error(response)['details']), {'address_line', 'city'})

    def test_not_enough_stock_changes_nothing(self):
        self.fill_cart(shirts=2, caps=1)
        self.cap.stock = 0
        self.cap.save()
        response = self.checkout()
        self.assertEqual(response.status_code, 400)
        self.assertIn('Cap: out of stock.', self.error(response)['details']['cart'])
        self.variant.refresh_from_db()
        self.assertEqual(self.variant.stock, 3)
        self.assertFalse(Order.objects.exists())
        self.assertEqual(CartItem.objects.count(), 2)

    def test_empty_cart(self):
        self.assertEqual(self.checkout().status_code, 400)

    def test_order_keeps_its_prices_when_the_product_changes(self):
        self.fill_cart()
        number = self.checkout().json()['order_number']
        self.cap.price = Decimal('99.00')
        self.cap.name = 'Renamed'
        self.cap.save()
        order = self.client.get(reverse('order-detail', args=[number])).json()
        self.assertEqual([(i['product_name'], i['unit_price']) for i in order['items']], [('Shirt', '30.00'), ('Cap', '10.00')])

    def test_cancel_puts_stock_back(self):
        self.fill_cart()
        number = self.checkout().json()['order_number']
        response = self.client.post(reverse('order-cancel', args=[number]), {'reason': 'Changed my mind'}, format='json')
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()['status'], 'cancelled')
        self.variant.refresh_from_db()
        self.assertEqual(self.variant.stock, 3)
        self.assertEqual(self.client.post(reverse('order-cancel', args=[number])).status_code, 400)

    def test_users_see_only_their_orders(self):
        self.fill_cart()
        number = self.checkout().json()['order_number']
        self.auth(self.make_user('other@example.com'))
        self.assertEqual(self.client.get(reverse('order-list')).json(), [])
        self.assertEqual(self.client.get(reverse('order-detail', args=[number])).status_code, 404)


class VendorOrderTests(APITestCase):
    def setUp(self):
        super().setUp()
        self.vendor = self.make_vendor()
        self.other_vendor = self.make_vendor('o@example.com', 'Other Shop')
        self.mine = make_product(self.vendor, name='Mine', price='10.00', stock=5)
        self.theirs = make_product(self.other_vendor, name='Theirs', price='10.00', stock=5)
        self.buyer = self.make_user()
        cart = Cart.objects.create(user=self.buyer)
        CartItem.objects.create(cart=cart, product=self.mine, quantity=2)
        CartItem.objects.create(cart=cart, product=self.theirs, quantity=1)
        self.auth(self.buyer)
        self.number = self.client.post(reverse('order-checkout'), ADDRESS, format='json').json()['order_number']
        self.order = Order.objects.get(order_number=self.number)
        self.item = self.order.items.get(product=self.mine)

    def confirm(self):
        self.order.status = Order.Status.CONFIRMED
        self.order.save()

    def move(self, status, item=None):
        return self.client.patch(reverse('vendor-order-item-detail', args=[(item or self.item).pk]), {'status': status}, format='json')

    def test_unpaid_orders_are_hidden_from_vendors(self):
        self.auth(self.vendor)
        self.assertEqual(self.client.get(reverse('vendor-order-item-list')).json(), [])
        self.assertEqual(self.move('processing').status_code, 404)

    def test_vendor_sees_only_their_lines_with_the_address(self):
        self.confirm()
        self.auth(self.vendor)
        lines = self.client.get(reverse('vendor-order-item-list')).json()
        self.assertEqual([line['product_name'] for line in lines], ['Mine'])
        self.assertEqual(lines[0]['customer']['city'], 'Dhaka')
        theirs = self.order.items.get(product=self.theirs)
        self.assertEqual(self.move('processing', theirs).status_code, 404)

    def test_status_steps_and_order_status(self):
        self.confirm()
        self.auth(self.vendor)
        self.assertEqual(self.move('delivered').status_code, 400)  # cannot skip steps
        self.assertEqual(self.move('processing').json()['status'], 'processing')
        self.order.refresh_from_db()
        self.assertEqual(self.order.status, 'processing')
        self.move('shipped')
        self.move('delivered')
        self.order.refresh_from_db()
        self.assertEqual(self.order.status, 'shipped')  # the other vendor's line is still open
        theirs = self.order.items.get(product=self.theirs)
        self.auth(self.other_vendor)
        for step in ('processing', 'shipped', 'delivered'):
            self.move(step, theirs)
        self.order.refresh_from_db()
        self.assertEqual(self.order.status, 'delivered')
        self.auth(self.buyer)
        self.assertEqual(self.client.post(reverse('order-cancel', args=[self.number])).status_code, 400)

    def test_vendor_cancelling_a_line_puts_stock_back(self):
        self.confirm()
        self.auth(self.vendor)
        self.assertEqual(self.move('cancelled').status_code, 200)
        self.mine.refresh_from_db()
        self.assertEqual(self.mine.stock, 5)
        self.order.refresh_from_db()
        self.assertEqual(self.order.status, 'confirmed')
        theirs = self.order.items.get(product=self.theirs)
        self.auth(self.other_vendor)
        self.move('cancelled', theirs)
        self.order.refresh_from_db()
        self.assertEqual(self.order.status, 'cancelled')

    def test_admin_sees_every_order(self):
        self.auth(self.make_admin())
        self.assertEqual(len(self.client.get(reverse('admin-order-list')).json()), 1)
        self.auth(self.buyer)
        self.assertEqual(self.client.get(reverse('admin-order-list')).status_code, 403)

    def test_item_statuses_are_listed_for_the_buyer(self):
        body = self.client.get(reverse('order-detail', args=[self.number])).json()
        self.assertEqual({i['status'] for i in body['items']}, {OrderItem.Status.PENDING})
        self.assertTrue(body['can_cancel'])
