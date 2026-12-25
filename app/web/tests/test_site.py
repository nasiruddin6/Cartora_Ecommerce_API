import re
import shutil
import tempfile

from django.core import mail
from django.core.cache import cache
from django.test import TestCase, override_settings
from django.urls import reverse

from app.cart.models import CartItem
from app.core.testing import make_category, make_product, tiny_png
from app.orders.models import Order, OrderItem
from app.products.models import Product
from app.users.models import User
from app.vendors.models import Vendor
from app.wishlist.models import WishlistItem

TEMP_MEDIA = tempfile.mkdtemp(prefix='cartora-web-media-')
PASSWORD = 'S3cure-pass!'


def tearDownModule():
    shutil.rmtree(TEMP_MEDIA, ignore_errors=True)


def last_code():
    return re.search(r'\b(\d{6})\b', mail.outbox[-1].body).group(1)


@override_settings(MEDIA_ROOT=TEMP_MEDIA)
class SiteTestCase(TestCase):
    def setUp(self):
        cache.clear()
        self.vendor_user = User.objects.create_user('vendor@example.com', PASSWORD, role='vendor', is_verified=True)
        Vendor.objects.create(user=self.vendor_user, shop_name='Prince of Darzi', status='approved')
        self.category = make_category('Men')
        self.jacket = make_product(self.vendor_user, self.category, 'Bomber Jacket', '28.00', variants=[({'Size': 'M'}, 2), ({'Size': 'L'}, 0)])
        self.tee = make_product(self.vendor_user, self.category, 'White Tee', '14.00', stock=5)
        self.buyer = User.objects.create_user('buyer@example.com', PASSWORD, is_verified=True, first_name='Amina')

    def sign_in(self, user):
        self.client.force_login(user)


class PublicPageTests(SiteTestCase):
    def test_public_pages_render(self):
        pages = ['web:home', 'web:products', 'web:hot_deals', 'web:new_arrivals', 'web:top_products', 'web:top_rated',
                 'web:vendors', 'web:login', 'web:register', 'web:forgot_password', 'web:about', 'web:faqs']
        for name in pages:
            with self.subTest(name):
                self.assertEqual(self.client.get(reverse(name)).status_code, 200)
        for key in ['terms', 'privacy', 'returns', 'cookies']:
            self.assertEqual(self.client.get(reverse('web:policy', args=[key])).status_code, 200)
        self.assertContains(self.client.get(reverse('web:product', args=[self.jacket.slug])), 'Bomber Jacket')
        self.assertContains(self.client.get(reverse('web:vendor', args=['prince-of-darzi'])), 'White Tee')

    def test_unknown_pages_and_hidden_products_404(self):
        self.assertContains(self.client.get('/no-such-page/'), 'Page not found', status_code=404)
        self.tee.is_active = False
        self.tee.save()
        self.assertEqual(self.client.get(reverse('web:product', args=[self.tee.slug])).status_code, 404)
        self.assertEqual(self.client.get(reverse('web:policy', args=['nope'])).status_code, 404)

    def test_search_filters_and_sort(self):
        response = self.client.get(reverse('web:products'), {'q': 'bomber'})
        self.assertContains(response, 'Bomber Jacket')
        self.assertNotContains(response, 'White Tee')
        cheap = self.client.get(reverse('web:products'), {'max_price': 20})
        self.assertContains(cheap, 'White Tee')
        self.assertNotContains(cheap, 'Bomber Jacket')
        self.assertContains(self.client.get(reverse('web:products'), {'min_price': 'abc'}), 'were not valid')

    def test_private_pages_need_sign_in(self):
        for name in ['web:cart', 'web:checkout', 'web:wishlist', 'web:orders', 'web:profile', 'web:vendor_dashboard']:
            response = self.client.get(reverse(name))
            self.assertRedirects(response, f"{reverse('web:login')}?next={reverse(name)}", fetch_redirect_response=False)


class AuthFlowTests(SiteTestCase):
    def test_register_verify_and_sign_in(self):
        data = {'first_name': 'Noor', 'email': 'Noor@Example.com', 'password': 'Lovely-pass-42', 'password_confirm': 'Lovely-pass-42',
                'role': 'customer', 'accept_terms': 'on'}
        response = self.client.post(reverse('web:register'), data)
        self.assertRedirects(response, reverse('web:verify'))
        user = User.objects.get(email='noor@example.com')
        self.assertFalse(user.is_verified)
        self.assertNotIn('Lovely-pass-42', mail.outbox[0].body)

        wrong = '000000' if last_code() != '000000' else '111111'
        self.assertContains(self.client.post(reverse('web:verify'), {'code': wrong}), 'not correct')
        response = self.client.post(reverse('web:verify'), {'code': last_code()})
        self.assertRedirects(response, reverse('web:home'))
        user.refresh_from_db()
        self.assertTrue(user.is_verified)
        self.assertEqual(int(self.client.session['_auth_user_id']), user.pk)

    def test_register_checks_input(self):
        data = {'first_name': 'X', 'email': 'buyer@example.com', 'password': '123', 'password_confirm': '124', 'role': 'admin'}
        response = self.client.post(reverse('web:register'), data)
        form = response.context['form']
        self.assertEqual(set(form.errors), {'email', 'password_confirm', 'role', 'accept_terms'})

    def test_unverified_user_is_sent_to_verify(self):
        User.objects.create_user('new@example.com', PASSWORD)
        response = self.client.post(reverse('web:login'), {'email': 'new@example.com', 'password': PASSWORD})
        self.assertTrue(response.url.startswith(reverse('web:verify')))
        self.assertNotIn('_auth_user_id', self.client.session)
        self.assertEqual(len(mail.outbox), 1)

    def test_login_wrong_password_and_next(self):
        response = self.client.post(reverse('web:login'), {'email': 'buyer@example.com', 'password': 'nope-nope'})
        self.assertContains(response, 'The email or password is not correct.')
        response = self.client.post(reverse('web:login'), {'email': 'BUYER@example.com', 'password': PASSWORD, 'next': '/cart/'})
        self.assertRedirects(response, '/cart/', fetch_redirect_response=False)
        evil = self.client.post(reverse('web:login'), {'email': 'buyer@example.com', 'password': PASSWORD, 'next': 'https://evil.example/'})
        self.assertEqual(evil.status_code, 302)  # already signed in from the line above, goes home

    def test_login_is_rate_limited(self):
        for _ in range(10):
            self.client.post(reverse('web:login'), {'email': 'buyer@example.com', 'password': 'wrong-pass'})
        response = self.client.post(reverse('web:login'), {'email': 'buyer@example.com', 'password': PASSWORD})
        self.assertEqual(response.status_code, 429)

    def test_forgot_and_reset_password(self):
        self.client.post(reverse('web:forgot_password'), {'email': 'buyer@example.com'})
        data = {'code': last_code(), 'new_password': 'Brand-new-pass9', 'new_password_confirm': 'Brand-new-pass9'}
        self.assertRedirects(self.client.post(reverse('web:reset_password'), data), reverse('web:login'))
        self.buyer.refresh_from_db()
        self.assertTrue(self.buyer.check_password('Brand-new-pass9'))

    def test_forgot_password_for_unknown_email_reveals_nothing(self):
        response = self.client.post(reverse('web:forgot_password'), {'email': 'ghost@example.com'}, follow=True)
        self.assertContains(response, 'If an account uses this email')
        self.assertEqual(len(mail.outbox), 0)

    def test_logout_needs_post(self):
        self.sign_in(self.buyer)
        self.assertEqual(self.client.get(reverse('web:logout')).status_code, 405)
        self.client.post(reverse('web:logout'))
        self.assertNotIn('_auth_user_id', self.client.session)


class ShoppingTests(SiteTestCase):
    def setUp(self):
        super().setUp()
        self.sign_in(self.buyer)
        self.medium = self.jacket.variants.get(options__Size='M')

    def add(self, product, **data):
        return self.client.post(reverse('web:cart_add', args=[product.pk]), {'quantity': 1, **data}, follow=True)

    def test_size_is_required_and_stock_is_checked(self):
        self.assertContains(self.add(self.jacket), 'Choose an option')
        large = self.jacket.variants.get(options__Size='L')
        self.assertContains(self.add(self.jacket, variant=large.pk), 'out of stock')
        self.assertContains(self.add(self.jacket, variant=self.medium.pk, quantity=3), 'Only 2 left')
        self.assertContains(self.add(self.jacket, variant=self.medium.pk), 'was added to your cart')
        self.assertEqual(CartItem.objects.get().variant, self.medium)

    def test_checkout_places_a_cash_on_delivery_order(self):
        self.add(self.jacket, variant=self.medium.pk, quantity=2)
        self.add(self.tee)
        self.assertContains(self.client.get(reverse('web:cart')), '$70.00')
        data = {'full_name': 'Amina Rahman', 'phone': '+8801711111111', 'delivery_method': 'delivery',
                'address_line': '12 Road 4', 'city': 'Dhaka', 'payment_method': 'cod'}
        response = self.client.post(reverse('web:checkout'), data)
        order = Order.objects.get()
        self.assertRedirects(response, reverse('web:order_placed', args=[order.order_number]))
        self.assertEqual((order.status, order.payment_status, str(order.total)), ('confirmed', 'unpaid', '75.00'))
        self.medium.refresh_from_db()
        self.assertEqual(self.medium.stock, 0)
        self.assertFalse(CartItem.objects.exists())
        self.assertContains(self.client.get(reverse('web:orders')), order.order_number)

    def test_checkout_needs_an_address_for_delivery_but_not_pickup(self):
        self.add(self.tee)
        response = self.client.post(reverse('web:checkout'), {'full_name': 'A', 'phone': '+8801711111111', 'delivery_method': 'delivery', 'payment_method': 'cod'})
        self.assertEqual(set(response.context['form'].errors), {'address_line', 'city'})
        response = self.client.post(reverse('web:checkout'), {'full_name': 'A', 'phone': '+8801711111111', 'delivery_method': 'pickup', 'payment_method': 'cod'})
        self.assertEqual(str(Order.objects.get().shipping_fee), '0.00')

    def test_cancel_order_puts_stock_back(self):
        self.add(self.tee)
        self.client.post(reverse('web:checkout'), {'full_name': 'A', 'phone': '+8801711111111', 'delivery_method': 'pickup', 'payment_method': 'cod'})
        order = Order.objects.get()
        self.client.post(reverse('web:order_cancel', args=[order.order_number]), {'reason': 'Changed my mind'})
        order.refresh_from_db()
        self.tee.refresh_from_db()
        self.assertEqual((order.status, self.tee.stock), ('cancelled', 5))

    def test_other_users_orders_are_hidden(self):
        order = Order.objects.create(user=self.vendor_user, full_name='X', phone='+8801711111111', subtotal=1, total=1)
        self.assertEqual(self.client.get(reverse('web:order_detail', args=[order.order_number])).status_code, 404)

    def test_wishlist_toggle_and_review(self):
        self.client.post(reverse('web:wishlist_toggle', args=[self.tee.pk]))
        self.assertTrue(WishlistItem.objects.filter(user=self.buyer, product=self.tee).exists())
        self.assertContains(self.client.get(reverse('web:wishlist')), 'White Tee')
        self.client.post(reverse('web:wishlist_toggle', args=[self.tee.pk]))
        self.assertFalse(WishlistItem.objects.exists())

        self.client.post(reverse('web:review_add', args=[self.tee.slug]), {'rating': 4, 'comment': 'Soft'})
        again = self.client.post(reverse('web:review_add', args=[self.tee.slug]), {'rating': 5}, follow=True)
        self.assertContains(again, 'already reviewed')
        self.assertContains(self.client.get(reverse('web:product', args=[self.tee.slug])), 'Soft')

    def test_profile_update_and_password_change(self):
        self.client.post(reverse('web:profile'), {'first_name': 'Noor', 'last_name': 'R', 'phone': '+8801711111111'})
        self.buyer.refresh_from_db()
        self.assertEqual(self.buyer.first_name, 'Noor')
        self.client.post(reverse('web:change_password'), {'old_password': PASSWORD, 'new_password1': 'Brand-new-pass9', 'new_password2': 'Brand-new-pass9'})
        self.buyer.refresh_from_db()
        self.assertTrue(self.buyer.check_password('Brand-new-pass9'))
        self.assertIn('_auth_user_id', self.client.session)  # still signed in here

    def test_csrf_is_enforced(self):
        client = self.client_class(enforce_csrf_checks=True)
        client.force_login(self.buyer)
        self.assertEqual(client.post(reverse('web:cart_add', args=[self.tee.pk]), {'quantity': 1}).status_code, 403)


class VendorPortalTests(SiteTestCase):
    def test_vendor_applies_and_waits_for_approval(self):
        new_vendor = User.objects.create_user('new@example.com', PASSWORD, role='vendor', is_verified=True)
        self.sign_in(new_vendor)
        self.assertRedirects(self.client.get(reverse('web:vendor_dashboard')), reverse('web:vendor_apply'))
        self.client.post(reverse('web:vendor_apply'), {'shop_name': 'Atelier Noor', 'city': 'Dhaka'})
        self.assertEqual(new_vendor.vendor.status, 'pending')
        self.assertContains(self.client.get(reverse('web:vendor_dashboard')), 'waiting for an admin')
        self.assertRedirects(self.client.get(reverse('web:vendor_product_add')), reverse('web:vendor_dashboard'))

    def test_customer_cannot_open_vendor_pages(self):
        self.sign_in(self.buyer)
        self.assertRedirects(self.client.get(reverse('web:vendor_products')), reverse('web:home'))

    def test_add_product_with_attributes_variants_and_photo(self):
        self.sign_in(self.vendor_user)
        data = {
            'name': 'Linen Shirt', 'description': 'Breezy', 'category': self.category.pk, 'price': '40.00', 'discount_percent': 10,
            'stock': 0, 'is_active': 'on', 'attr_count': 2, 'attr-0-name': 'Material', 'attr-0-value': 'Linen',
            'variant_count': 3, 'variant-0-options': 'Size: M, Color: White', 'variant-0-stock': 3,
            'variant-1-options': 'size: L, color: White', 'variant-1-stock': 1, 'variant-1-price': '45.00',
            'images': tiny_png(),
        }
        response = self.client.post(reverse('web:vendor_product_add'), data)
        product = Product.objects.get(name='Linen Shirt')
        self.assertRedirects(response, reverse('web:vendor_product', args=[product.pk]))
        self.assertEqual(product.variants.count(), 2)
        self.assertEqual(product.variants.get(stock=1).options, {'Size': 'L', 'Color': 'White'})
        self.assertEqual(product.images.count(), 1)
        self.assertEqual(product.attributes.get().value, 'Linen')
        self.assertContains(self.client.get(reverse('web:product', args=[product.slug])), 'M / White')

    def test_product_form_shows_variant_rule_errors(self):
        self.sign_in(self.vendor_user)
        data = {'name': 'Bad', 'category': self.category.pk, 'price': '10.00', 'discount_percent': 0, 'stock': 0,
                'attr_count': 0, 'variant_count': 2, 'variant-0-options': 'Size: M', 'variant-1-options': 'Color: Red'}
        response = self.client.post(reverse('web:vendor_product_add'), data)
        self.assertContains(response, 'same option names')
        bad = dict(data, **{'variant-1-options': 'Size'})
        self.assertContains(self.client.post(reverse('web:vendor_product_add'), bad), 'needs a name and a value')
        self.assertFalse(Product.objects.filter(name='Bad').exists())

    def test_vendor_cannot_edit_another_vendors_product(self):
        other = User.objects.create_user('o@example.com', PASSWORD, role='vendor', is_verified=True)
        Vendor.objects.create(user=other, shop_name='Other', status='approved')
        self.sign_in(other)
        self.assertEqual(self.client.get(reverse('web:vendor_product_edit', args=[self.tee.pk])).status_code, 404)
        self.assertEqual(self.client.post(reverse('web:vendor_product_delete', args=[self.tee.pk])).status_code, 404)

    def test_vendor_moves_order_lines_forward(self):
        order = Order.objects.create(user=self.buyer, full_name='A', phone='+8801711111111', subtotal=14, total=14, status='confirmed')
        line = OrderItem.objects.create(order=order, product=self.tee, vendor=self.vendor_user.vendor, product_name='White Tee',
                                        sku='x', unit_price=14, quantity=1, line_total=14)
        self.sign_in(self.vendor_user)
        self.assertContains(self.client.get(reverse('web:vendor_orders')), order.order_number)
        self.client.post(reverse('web:vendor_order_update', args=[line.pk]), {'status': 'delivered'})
        line.refresh_from_db()
        self.assertEqual(line.status, 'pending')  # cannot skip steps
        for step in ('processing', 'shipped', 'delivered'):
            self.client.post(reverse('web:vendor_order_update', args=[line.pk]), {'status': step})
        order.refresh_from_db()
        self.assertEqual(order.status, 'delivered')
        self.assertContains(self.client.get(reverse('web:vendor_dashboard')), '$14.00')
