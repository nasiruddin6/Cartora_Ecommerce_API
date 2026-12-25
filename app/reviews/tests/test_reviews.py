from django.urls import reverse

from app.core.testing import APITestCase, make_product
from app.orders.models import Order, OrderItem


class ReviewTests(APITestCase):
    def setUp(self):
        super().setUp()
        self.vendor = self.make_vendor()
        self.product = make_product(self.vendor)
        self.url = reverse('product-reviews', args=[self.product.slug])
        self.user = self.make_user(first_name='Amina', last_name='Rahman')

    def review(self, user, rating=5, **extra):
        self.auth(user)
        return self.client.post(self.url, {'rating': rating, 'comment': 'Lovely', **extra}, format='json')

    def deliver_to(self, user):
        order = Order.objects.create(user=user, full_name='A', phone='+8801711111111', subtotal=1, total=1, status='delivered')
        OrderItem.objects.create(order=order, product=self.product, vendor=self.vendor.vendor, product_name='x', sku='x',
                                 unit_price=1, quantity=1, line_total=1, status='delivered')

    def test_review_and_verified_purchase_flag(self):
        response = self.review(self.user)
        self.assertEqual(response.status_code, 201)
        self.assertEqual((response.json()['is_verified_purchase'], response.json()['reviewer']), (False, 'Amina R.'))
        buyer = self.make_user('buyer@example.com')
        self.deliver_to(buyer)
        self.assertTrue(self.review(buyer, 4).json()['is_verified_purchase'])

    def test_one_review_per_product_and_not_your_own(self):
        self.review(self.user)
        self.assertEqual(self.review(self.user).status_code, 400)
        self.assertEqual(self.review(self.vendor).status_code, 403)

    def test_rating_must_be_1_to_5(self):
        self.assertEqual(self.review(self.user, rating=6).status_code, 400)
        self.assertEqual(self.review(self.user, rating=0).status_code, 400)

    def test_summary_breakdown_and_product_rating(self):
        for i, rating in enumerate([5, 5, 4, 1]):
            self.review(self.make_user(f'u{i}@example.com'), rating)
        self.logout()
        summary = self.client.get(reverse('product-review-summary', args=[self.product.slug])).json()
        self.assertEqual(summary, {'average': 3.75, 'count': 4, 'breakdown': {'5': 2, '4': 1, '3': 0, '2': 0, '1': 1}})
        listed = self.client.get(reverse('product-list')).json()[0]
        self.assertEqual((listed['rating_avg'], listed['rating_count']), (3.75, 4))
        self.assertEqual(len(self.client.get(self.url, {'rating': 5}).json()), 2)
        top = self.client.get(reverse('product-list'), {'min_rating': 4}).json()
        self.assertEqual(top, [])

    def test_edit_and_delete_only_your_own(self):
        review_id = self.review(self.user).json()['id']
        url = reverse('review-detail', args=[review_id])
        self.assertEqual(self.client.patch(url, {'rating': 3}, format='json').json()['rating'], 3)
        self.auth(self.make_user('other@example.com'))
        self.assertEqual(self.client.patch(url, {'rating': 1}, format='json').status_code, 404)
        self.assertEqual(self.client.delete(url).status_code, 404)
        self.auth(self.user)
        self.assertEqual(self.client.delete(url).status_code, 204)

    def test_reading_reviews_is_public_but_writing_needs_sign_in(self):
        self.assertEqual(self.client.get(self.url).status_code, 200)
        self.assertEqual(self.client.post(self.url, {'rating': 5}).status_code, 401)
