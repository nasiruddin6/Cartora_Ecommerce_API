from django.urls import reverse

from app.core.testing import APITestCase, make_category, make_product


class CartTests(APITestCase):
    def setUp(self):
        super().setUp()
        self.vendor = self.make_vendor()
        category = make_category('Shirts')
        self.shirt = make_product(self.vendor, category, 'Shirt', '20.00', variants=[({'Size': 'M'}, 3), ({'Size': 'L'}, 0)])
        self.cap = make_product(self.vendor, category, 'Cap', '10.00', stock=2)
        self.m, self.large = self.shirt.variants.order_by('id')
        self.user = self.make_user()
        self.auth(self.user)

    def add(self, product, variant=None, quantity=1):
        data = {'product': product.pk, 'quantity': quantity}
        if variant:
            data['variant'] = variant.pk
        return self.client.post(reverse('cart-items'), data, format='json')

    def test_sign_in_is_required(self):
        self.logout()
        self.assertEqual(self.client.get(reverse('cart')).status_code, 401)

    def test_a_product_with_variants_needs_a_variant(self):
        response = self.add(self.shirt)
        self.assertEqual(response.status_code, 400)
        self.assertIn('variant', self.error(response)['details'])

    def test_variant_must_belong_to_the_product(self):
        other = make_product(self.vendor, name='Other', variants=[({'Size': 'S'}, 5)])
        response = self.add(self.shirt, other.variants.first())
        self.assertEqual(response.status_code, 400)

    def test_add_merges_same_item_and_totals(self):
        self.add(self.shirt, self.m)
        self.add(self.shirt, self.m, 2)
        response = self.add(self.cap)
        self.assertEqual(response.status_code, 201)
        body = response.json()
        self.assertEqual([i['quantity'] for i in body['items']], [3, 1])
        self.assertEqual((body['item_count'], body['subtotal']), (4, '70.00'))
        self.assertEqual(body['items'][0]['variant']['options'], {'Size': 'M'})

    def test_stock_limits(self):
        self.assertEqual(self.add(self.shirt, self.large).status_code, 400)  # out of stock
        self.add(self.shirt, self.m, 3)
        response = self.add(self.shirt, self.m)
        self.assertEqual(response.status_code, 400)
        self.assertIn('Only 3 left', str(self.error(response)['details']))

    def test_change_and_remove_items(self):
        item_id = self.add(self.cap).json()['items'][0]['id']
        url = reverse('cart-item', args=[item_id])
        self.assertEqual(self.client.patch(url, {'quantity': 5}, format='json').status_code, 400)
        self.assertEqual(self.client.patch(url, {'quantity': 2}, format='json').json()['subtotal'], '20.00')
        self.assertEqual(self.client.delete(url).json()['items'], [])

    def test_cannot_touch_another_users_cart(self):
        item_id = self.add(self.cap).json()['items'][0]['id']
        self.auth(self.make_user('other@example.com'))
        self.assertEqual(self.client.delete(reverse('cart-item', args=[item_id])).status_code, 404)

    def test_vendor_cannot_buy_own_product_and_hidden_products_are_refused(self):
        self.auth(self.vendor)
        self.assertEqual(self.add(self.cap).status_code, 400)
        self.auth(self.user)
        self.cap.is_active = False
        self.cap.save()
        self.assertEqual(self.add(self.cap).status_code, 400)

    def test_sale_price_is_used(self):
        self.cap.discount_percent = 50
        self.cap.save()
        self.assertEqual(self.add(self.cap).json()['subtotal'], '5.00')

    def test_clear_cart(self):
        self.add(self.cap)
        self.assertEqual(self.client.delete(reverse('cart')).status_code, 204)
        self.assertEqual(self.client.get(reverse('cart')).json()['item_count'], 0)
