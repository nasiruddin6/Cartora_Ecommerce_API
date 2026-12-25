from datetime import timedelta

from django.urls import reverse
from django.utils import timezone

from app.core.testing import APITestCase, make_category, make_product
from app.orders.models import Order, OrderItem
from app.products.models import ProductAttribute, AttributeName


class StoreTests(APITestCase):
    def setUp(self):
        super().setUp()
        self.vendor = self.make_vendor()
        self.clothing = make_category('Clothing')
        self.shirts = make_category('Shirts', parent=self.clothing)
        self.shoes = make_category('Shoes')
        now = timezone.now()
        self.shirt = make_product(self.vendor, self.shirts, 'Linen Shirt', '50.00', variants=[({'Size': 'M', 'Color': 'Red'}, 2), ({'Size': 'L', 'Color': 'Blue'}, 0)])
        self.boot = make_product(self.vendor, self.shoes, 'Desert Boot', '120.00', stock=0)
        self.sale = make_product(self.vendor, self.shirts, 'Oxford Shirt', '80.00', discount_percent=50, discount_ends_at=now + timedelta(hours=5))
        self.old_sale = make_product(self.vendor, self.shoes, 'Loafer', '90.00', discount_percent=50, discount_ends_at=now - timedelta(hours=1))
        ProductAttribute.objects.create(product=self.boot, attribute=AttributeName.for_name('Material'), value='Suede')
        make_product(self.vendor, self.shoes, 'Hidden', is_active=False)
        make_product(self.make_vendor('p@example.com', 'Pending', approved=False), self.shoes, 'Pending product')

    def names(self, params=None, url='product-list'):
        response = self.client.get(reverse(url), params or {})
        self.assertEqual(response.status_code, 200, response.content)
        return sorted(p['name'] for p in response.json())

    def test_only_live_products_show(self):
        self.assertEqual(self.names(), ['Desert Boot', 'Linen Shirt', 'Loafer', 'Oxford Shirt'])
        self.assertEqual(self.client.get(reverse('product-detail', args=['hidden'])).status_code, 404)

    def test_category_filter_includes_subcategories(self):
        self.assertEqual(self.names({'category': 'clothing'}), ['Linen Shirt', 'Oxford Shirt'])
        self.assertEqual(self.names({'category': 'nope'}), [])

    def test_price_filters_use_the_sale_price(self):
        self.assertEqual(self.names({'max_price': 45}), ['Oxford Shirt'])  # 80 at 50% off
        self.assertEqual(self.names({'min_price': 85}), ['Desert Boot', 'Loafer'])  # the loafer's sale ended

    def test_stock_sale_and_attribute_filters(self):
        self.assertEqual(self.names({'in_stock': 'false'}), ['Desert Boot'])
        self.assertEqual(self.names({'on_sale': 'true'}), ['Oxford Shirt'])
        self.assertEqual(self.names({'attr': 'color:red'}), ['Linen Shirt'])
        self.assertEqual(self.names({'attr': 'Material:Suede'}), ['Desert Boot'])
        # Each attr must match the product, not one single variant: Red (size M) and size L are both on the shirt.
        both = self.client.get(reverse('product-list') + '?attr=Color:Red&attr=Size:L').json()
        self.assertEqual([p['name'] for p in both], ['Linen Shirt'])
        self.assertEqual(self.client.get(reverse('product-list') + '?attr=Color:Red&attr=Material:Suede').json(), [])
        bad = self.client.get(reverse('product-list'), {'attr': 'Color'})
        self.assertEqual(bad.status_code, 400)

    def test_search_and_ordering(self):
        self.assertEqual(self.names({'search': 'boot'}), ['Desert Boot'])
        response = self.client.get(reverse('product-list'), {'ordering': 'final_price'}).json()
        self.assertEqual([p['name'] for p in response][0], 'Oxford Shirt')

    def test_pagination_only_when_asked(self):
        self.assertIsInstance(self.client.get(reverse('product-list')).json(), list)
        page = self.client.get(reverse('product-list'), {'page_size': 2}).json()
        self.assertEqual((page['count'], len(page['results'])), (4, 2))
        self.assertIsNotNone(page['next'])

    def test_detail_shows_variants_options_and_prices(self):
        body = self.client.get(reverse('product-detail', args=[self.shirt.slug])).json()
        self.assertEqual(body['options'], {'Size': ['M', 'L'], 'Color': ['Red', 'Blue']})
        self.assertEqual([v['in_stock'] for v in body['variants']], [True, False])
        self.assertEqual(body['stock'], 2)
        self.assertTrue(body['in_stock'])
        self.assertEqual(body['rating_summary']['breakdown'], {'5': 0, '4': 0, '3': 0, '2': 0, '1': 0})
        sale = self.client.get(reverse('product-detail', args=[self.sale.slug])).json()
        self.assertEqual((sale['final_price'], sale['is_on_sale']), ('40.00', True))
        old = self.client.get(reverse('product-detail', args=[self.old_sale.slug])).json()
        self.assertEqual((old['final_price'], old['is_on_sale'], old['sale_ends_at']), ('90.00', False, None))

    def test_flash_sales_new_arrivals_and_best_sellers(self):
        self.assertEqual(self.names(url='product-flash-sales'), ['Oxford Shirt'])
        self.boot.__class__.objects.filter(pk=self.boot.pk).update(created_at=timezone.now() - timedelta(days=40))
        self.assertNotIn('Desert Boot', self.names(url='product-new-arrivals'))

        buyer = self.make_user()
        for status, qty in [(Order.Status.CONFIRMED, 3), (Order.Status.PENDING_PAYMENT, 50), (Order.Status.CANCELLED, 50)]:
            order = Order.objects.create(user=buyer, full_name='A', phone='+8801711111111', subtotal=1, total=1, status=status)
            OrderItem.objects.create(order=order, product=self.boot, vendor=self.vendor.vendor, product_name='x', sku='x',
                                     unit_price=1, quantity=qty, line_total=1)
        best = self.client.get(reverse('product-best-sellers')).json()
        self.assertEqual([(p['name'], p['sold_count']) for p in best], [('Desert Boot', 3)])

    def test_facets_follow_the_filters(self):
        facets = self.client.get(reverse('product-facets')).json()
        self.assertEqual(facets['total'], 4)
        self.assertEqual({c['slug']: c['count'] for c in facets['categories']}, {'shirts': 2, 'shoes': 2})
        self.assertEqual(facets['attributes']['Color'], [{'value': 'Red', 'count': 1}, {'value': 'Blue', 'count': 1}])
        self.assertEqual(facets['attributes']['Material'], [{'value': 'Suede', 'count': 1}])
        self.assertEqual((facets['in_stock'], facets['on_sale']), (3, 1))
        self.assertEqual(float(facets['price']['min']), 40.0)
        shirts = self.client.get(reverse('product-facets'), {'category': 'shirts'}).json()
        self.assertEqual(shirts['total'], 2)
        self.assertNotIn('Material', shirts['attributes'])


class CatalogTests(APITestCase):
    def test_category_counts_include_subcategories_and_tree(self):
        vendor = self.make_vendor()
        clothing = make_category('Clothing')
        shirts = make_category('Shirts', parent=clothing)
        make_product(vendor, shirts)
        make_product(vendor, clothing, name='Scarf')
        counts = {c['slug']: c['product_count'] for c in self.client.get(reverse('category-list')).json()}
        self.assertEqual(counts, {'clothing': 2, 'shirts': 1})
        tree = self.client.get(reverse('category-tree')).json()
        self.assertEqual(tree[0]['children'][0]['slug'], 'shirts')

    def test_only_admins_change_categories(self):
        self.auth(self.make_user())
        self.assertEqual(self.client.post(reverse('category-list'), {'name': 'X'}).status_code, 403)
        self.auth(self.make_admin())
        response = self.client.post(reverse('category-list'), {'name': 'Bags'}, format='json')
        self.assertEqual(response.status_code, 201)

    def test_category_with_products_cannot_be_deleted(self):
        category = make_category('Shirts')
        make_product(self.make_vendor(), category)
        self.auth(self.make_admin())
        response = self.client.delete(reverse('category-detail', args=['shirts']))
        self.assertEqual(response.status_code, 400)

    def test_category_cannot_be_its_own_parent(self):
        parent = make_category('Clothing')
        child = make_category('Shirts', parent=parent)
        self.auth(self.make_admin())
        response = self.client.patch(reverse('category-detail', args=['clothing']), {'parent': child.pk}, format='json')
        self.assertEqual(response.status_code, 400)

    def test_attribute_autocomplete(self):
        for name in ['Color', 'Collar', 'Size']:
            AttributeName.for_name(name)
        names = [a['name'] for a in self.client.get(reverse('attribute-names'), {'search': 'co'}).json()]
        self.assertEqual(names, ['Collar', 'Color'])
