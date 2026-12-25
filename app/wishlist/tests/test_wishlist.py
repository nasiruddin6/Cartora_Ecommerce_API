from django.urls import reverse

from app.core.testing import APITestCase, make_product


class WishlistTests(APITestCase):
    def setUp(self):
        super().setUp()
        self.product = make_product(self.make_vendor())
        self.user = self.make_user()
        self.auth(self.user)

    def add(self, product_id):
        return self.client.post(reverse('wishlist'), {'product': product_id}, format='json')

    def test_add_list_and_remove(self):
        response = self.add(self.product.pk)
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.json()['product']['name'], 'Linen Shirt')
        self.assertEqual(len(self.client.get(reverse('wishlist')).json()), 1)
        self.assertEqual(self.client.delete(reverse('wishlist-item', args=[self.product.pk])).status_code, 204)
        self.assertEqual(self.client.get(reverse('wishlist')).json(), [])

    def test_no_duplicates(self):
        self.add(self.product.pk)
        response = self.add(self.product.pk)
        self.assertEqual(response.status_code, 400)
        self.assertIn('already in your wishlist', str(self.error(response)['details']))

    def test_hidden_or_missing_products_cannot_be_saved(self):
        self.product.is_active = False
        self.product.save()
        self.assertEqual(self.add(self.product.pk).status_code, 400)
        self.assertEqual(self.add(9999).status_code, 400)

    def test_wishlists_are_private(self):
        self.add(self.product.pk)
        self.auth(self.make_user('other@example.com'))
        self.assertEqual(self.client.get(reverse('wishlist')).json(), [])
        self.assertEqual(self.client.delete(reverse('wishlist-item', args=[self.product.pk])).status_code, 404)
