from datetime import timedelta
from decimal import Decimal

from django.urls import reverse
from django.utils import timezone

from app.core.testing import APITestCase, make_category, make_product, tiny_png
from app.orders.models import Order, OrderItem
from app.products.models import AttributeName, Product, ProductVariant


class VendorProductTests(APITestCase):
    def setUp(self):
        super().setUp()
        self.vendor = self.make_vendor()
        self.category = make_category('Shirts')
        self.auth(self.vendor)

    def create(self, **extra):
        data = {'name': 'Linen Shirt', 'category': self.category.pk, 'price': '50.00', 'stock': 5, **extra}
        return self.client.post(reverse('vendor-product-list'), data, format='json')

    def test_create_with_attributes_and_variants(self):
        response = self.create(
            attributes_input=[{'name': 'Material', 'value': 'Linen'}, {'name': 'Fit', 'value': 'Relaxed'}],
            variants_input=[
                {'options': {'Size': 'M', 'Color': 'White'}, 'stock': 3},
                {'options': {'size': 'L', 'color': 'White'}, 'stock': 2, 'price': '55.00'},
            ],
        )
        self.assertEqual(response.status_code, 201, response.json())
        body = response.json()
        self.assertTrue(body['sku'].startswith('CRT-'))
        self.assertEqual(body['stock'], 5)  # sum of the variants
        self.assertEqual(body['options'], {'Size': ['M', 'L'], 'Color': ['White']})
        # The first variant's spelling of option names is used for every variant.
        self.assertEqual(body['variants'][1]['options'], {'Size': 'L', 'Color': 'White'})
        self.assertEqual(body['variants'][1]['final_price'], '55.00')
        self.assertEqual({a['name'] for a in body['attributes']}, {'Material', 'Fit'})
        self.assertEqual(set(AttributeName.objects.values_list('key', flat=True)), {'material', 'fit', 'size', 'color'})

    def test_attribute_names_are_shared_ignoring_case(self):
        self.create(attributes_input=[{'name': 'Material', 'value': 'Linen'}])
        self.create(name='Other', attributes_input=[{'name': 'material', 'value': 'Wool'}])
        self.assertEqual(AttributeName.objects.count(), 1)

    def test_duplicate_attribute_names_are_refused(self):
        response = self.create(attributes_input=[{'name': 'Color', 'value': 'Red'}, {'name': 'color', 'value': 'Blue'}])
        self.assertEqual(response.status_code, 400)
        self.assertIn('listed twice', str(self.error(response)['details']))

    def test_variant_rules(self):
        cases = {
            'too many options': [{'options': {f'O{i}': 'x' for i in range(6)}}],
            'different option names': [{'options': {'Size': 'M'}}, {'options': {'Color': 'Red'}}],
            'duplicate combination': [{'options': {'Size': 'M', 'Color': 'Red'}}, {'options': {'color': 'red', 'size': 'm'}}],
            'empty options': [{'options': {}}],
            'forbidden character': [{'options': {'Size|Fit': 'M'}}],
            'too many variants': [{'options': {'Size': str(i)}} for i in range(101)],
        }
        for label, variants in cases.items():
            with self.subTest(label):
                response = self.create(variants_input=variants)
                self.assertEqual(response.status_code, 400, label)
                self.assertIn('variants_input', self.error(response)['details'])

    def test_update_syncs_variants(self):
        product_id = self.create(variants_input=[
            {'options': {'Size': 'S'}, 'stock': 1}, {'options': {'Size': 'M'}, 'stock': 1}, {'options': {'Size': 'L'}, 'stock': 1},
        ]).json()['id']
        product = Product.objects.get(pk=product_id)
        s, m, large = product.variants.order_by('id')
        # An order already uses size L, so it must survive.
        order = Order.objects.create(user=self.make_user(), full_name='A', phone='+8801711111111', subtotal=1, total=1)
        OrderItem.objects.create(order=order, product=product, variant=large, vendor=self.vendor.vendor, product_name='x',
                                 sku=large.sku, unit_price=1, quantity=1, line_total=1)

        response = self.client.patch(reverse('vendor-product-detail', args=[product_id]), {'variants_input': [
            {'options': {'size': 's'}, 'stock': 9}, {'options': {'Size': 'XL'}, 'stock': 4},
        ]}, format='json')
        self.assertEqual(response.status_code, 200, response.json())

        s.refresh_from_db()
        self.assertEqual((s.stock, s.sku), (9, s.sku))  # matched by options and updated in place
        self.assertFalse(ProductVariant.objects.filter(pk=m.pk).exists())  # unused, so deleted
        large.refresh_from_db()
        self.assertFalse(large.is_active)  # ordered, so kept but hidden
        # The option name keeps its existing spelling; the value takes the vendor's latest spelling.
        self.assertEqual(sorted(v['options']['Size'] for v in response.json()['variants'] if v['is_active']), ['XL', 's'])
        store = self.client.get(reverse('product-detail', args=[product.slug])).json()
        self.assertEqual(store['options'], {'Size': ['s', 'XL']})

    def test_vendor_cannot_touch_another_vendors_product(self):
        theirs = make_product(self.make_vendor('other@example.com', 'Other Shop'))
        url = reverse('vendor-product-detail', args=[theirs.pk])
        self.assertEqual(self.client.get(url).status_code, 404)
        self.assertEqual(self.client.patch(url, {'price': '1.00'}, format='json').status_code, 404)
        self.assertEqual(self.client.delete(url).status_code, 404)
        self.assertEqual([p['id'] for p in self.client.get(reverse('vendor-product-list')).json()], [])

    def test_customers_cannot_use_vendor_endpoints(self):
        self.auth(self.make_user())
        self.assertEqual(self.client.get(reverse('vendor-product-list')).status_code, 403)

    def test_discount_dates_are_checked(self):
        now = timezone.now()
        response = self.create(discount_percent=10, discount_starts_at=now + timedelta(days=2), discount_ends_at=now + timedelta(days=1))
        self.assertEqual(response.status_code, 400)
        self.assertEqual(self.create(discount_percent=95).status_code, 400)

    def test_duplicate_sku_is_refused(self):
        self.create(sku='shirt-1')
        response = self.create(name='Again', sku='SHIRT-1')
        self.assertEqual(response.status_code, 400)

    def test_photos_upload_limit_and_delete(self):
        product_id = self.create().json()['id']
        url = reverse('vendor-product-images', args=[product_id])
        response = self.client.post(url, {'image': tiny_png(), 'alt_text': 'Front'}, format='multipart')
        self.assertEqual(response.status_code, 201, response.json())
        image_id = response.json()['id']
        for _ in range(7):
            self.client.post(url, {'image': tiny_png()}, format='multipart')
        self.assertEqual(self.client.post(url, {'image': tiny_png()}, format='multipart').status_code, 400)
        delete = self.client.delete(reverse('vendor-product-delete-image', args=[product_id, image_id]))
        self.assertEqual(delete.status_code, 204)
        self.assertEqual(Product.objects.get(pk=product_id).images.count(), 7)

    def test_not_an_image_is_refused(self):
        from django.core.files.uploadedfile import SimpleUploadedFile

        product_id = self.create().json()['id']
        fake = SimpleUploadedFile('x.png', b'not an image', content_type='image/png')
        response = self.client.post(reverse('vendor-product-images', args=[product_id]), {'image': fake}, format='multipart')
        self.assertEqual(response.status_code, 400)

    def test_deleting_an_ordered_product_hides_it(self):
        product = make_product(self.vendor, self.category)
        order = Order.objects.create(user=self.make_user(), full_name='A', phone='+8801711111111', subtotal=1, total=1)
        OrderItem.objects.create(order=order, product=product, vendor=self.vendor.vendor, product_name='x', sku='x',
                                 unit_price=1, quantity=1, line_total=1)
        response = self.client.delete(reverse('vendor-product-detail', args=[product.pk]))
        self.assertEqual(response.status_code, 200)
        product.refresh_from_db()
        self.assertFalse(product.is_active)
        unused = make_product(self.vendor, self.category, name='Unused')
        self.assertEqual(self.client.delete(reverse('vendor-product-detail', args=[unused.pk])).status_code, 204)

    def test_sale_price_rounds_to_the_cent(self):
        product = make_product(self.vendor, self.category, price='89.99', discount_percent=15)
        product.refresh_from_db()
        self.assertEqual(product.sale_price(), Decimal('76.49'))
