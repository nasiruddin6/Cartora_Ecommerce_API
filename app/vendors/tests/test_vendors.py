from django.core import mail
from django.urls import reverse

from app.core.testing import APITestCase, make_product
from app.vendors.models import Vendor


class VendorApplicationTests(APITestCase):
    def test_vendor_applies_and_waits_for_review(self):
        user = self.make_user('v@example.com', role='vendor')
        self.auth(user)
        response = self.client.post(reverse('my-shop'), {'shop_name': 'Atelier Noor', 'city': 'Dhaka'}, format='json')
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.json()['status'], 'pending')
        self.assertEqual(response.json()['slug'], 'atelier-noor')
        again = self.client.post(reverse('my-shop'), {'shop_name': 'Second'}, format='json')
        self.assertEqual(again.status_code, 400)

    def test_customer_cannot_apply(self):
        self.auth(self.make_user())
        response = self.client.post(reverse('my-shop'), {'shop_name': 'Nope'}, format='json')
        self.assertEqual(response.status_code, 403)

    def test_vendor_cannot_set_their_own_status(self):
        user = self.make_user('v@example.com', role='vendor')
        self.auth(user)
        self.client.post(reverse('my-shop'), {'shop_name': 'Atelier Noor', 'status': 'approved'}, format='json')
        self.assertEqual(Vendor.objects.get().status, 'pending')

    def test_pending_vendor_cannot_add_products(self):
        self.auth(self.make_vendor(approved=False))
        self.assertEqual(self.client.get(reverse('vendor-product-list')).status_code, 403)


class AdminReviewTests(APITestCase):
    def setUp(self):
        super().setUp()
        self.vendor_user = self.make_vendor(approved=False)
        self.vendor = self.vendor_user.vendor

    def test_admin_approves_and_vendor_is_emailed(self):
        self.auth(self.make_admin())
        response = self.client.post(reverse('admin-vendor-approve', args=[self.vendor.pk]))
        self.assertEqual(response.status_code, 200)
        self.vendor.refresh_from_db()
        self.assertTrue(self.vendor.is_approved)
        self.assertIsNotNone(self.vendor.approved_at)
        self.assertEqual(mail.outbox[-1].to, [self.vendor_user.email])
        self.auth(self.vendor_user)
        self.assertEqual(self.client.get(reverse('vendor-product-list')).status_code, 200)

    def test_rejected_shop_goes_back_to_review_after_an_edit(self):
        self.auth(self.make_admin())
        self.client.post(reverse('admin-vendor-reject', args=[self.vendor.pk]), {'reason': 'Add a real address.'}, format='json')
        self.vendor.refresh_from_db()
        self.assertEqual((self.vendor.status, self.vendor.rejection_reason), ('rejected', 'Add a real address.'))
        self.auth(self.vendor_user)
        self.client.patch(reverse('my-shop'), {'address': '12 Road 4'}, format='json')
        self.vendor.refresh_from_db()
        self.assertEqual((self.vendor.status, self.vendor.rejection_reason), ('pending', ''))

    def test_only_admins_review_shops(self):
        self.auth(self.make_user())
        self.assertEqual(self.client.post(reverse('admin-vendor-approve', args=[self.vendor.pk])).status_code, 403)
        self.assertEqual(self.client.get(reverse('admin-vendor-list')).status_code, 403)

    def test_admin_lists_pending_shops(self):
        self.make_vendor('ok@example.com', 'Live Shop')
        self.auth(self.make_admin())
        response = self.client.get(reverse('admin-vendor-list'), {'status': 'pending'})
        self.assertEqual([v['shop_name'] for v in response.json()], ['Northlane Cobblers'])


class PublicVendorTests(APITestCase):
    def test_only_approved_vendors_are_listed_with_product_counts(self):
        live = self.make_vendor('a@example.com', 'Live Shop')
        self.make_vendor('b@example.com', 'Hidden Shop', approved=False)
        make_product(live)
        response = self.client.get(reverse('vendor-list'))
        self.assertEqual(response.status_code, 200)
        self.assertEqual([(v['shop_name'], v['product_count']) for v in response.json()], [('Live Shop', 1)])
        self.assertEqual(self.client.get(reverse('vendor-detail', args=['hidden-shop'])).status_code, 404)

    def test_suspending_a_shop_hides_its_products(self):
        live = self.make_vendor()
        make_product(live)
        self.assertEqual(len(self.client.get(reverse('product-list')).json()), 1)
        self.auth(self.make_admin())
        self.client.post(reverse('admin-vendor-suspend', args=[live.vendor.pk]))
        self.logout()
        self.assertEqual(self.client.get(reverse('product-list')).json(), [])
