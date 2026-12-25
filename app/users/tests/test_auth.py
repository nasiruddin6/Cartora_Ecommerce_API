import re
from datetime import timedelta
from unittest import mock

from django.core import mail
from django.urls import reverse
from django.utils import timezone
from rest_framework.throttling import ScopedRateThrottle

from app.core.testing import APITestCase, User
from app.users.models import EmailCode

PASSWORD = 'S3cure-pass!'


def last_code():
    return re.search(r'\b(\d{6})\b', mail.outbox[-1].body).group(1)


class RegisterTests(APITestCase):
    def register(self, **extra):
        data = {'email': 'Amina@Example.com', 'password': PASSWORD, 'first_name': 'Amina', **extra}
        return self.client.post(reverse('register'), data, format='json')

    def test_register_creates_unverified_user_and_emails_a_6_digit_code(self):
        response = self.register()
        self.assertEqual(response.status_code, 201)
        user = User.objects.get(email='amina@example.com')
        self.assertFalse(user.is_verified)
        self.assertEqual(user.role, 'customer')
        self.assertEqual(len(mail.outbox), 1)
        self.assertRegex(last_code(), r'^\d{6}$')
        self.assertNotIn(PASSWORD, mail.outbox[0].body)
        # Only a hash of the code is stored.
        self.assertNotEqual(EmailCode.objects.get().code_hash, last_code())

    def test_vendor_can_register_but_admin_role_is_refused(self):
        self.assertEqual(self.register(role='vendor').status_code, 201)
        response = self.register(email='x@example.com', role='admin')
        self.assertEqual(response.status_code, 400)
        self.assertIn('role', self.error(response)['details'])

    def test_duplicate_email_is_refused_ignoring_case(self):
        self.register()
        response = self.register(email='AMINA@example.com')
        self.assertEqual(response.status_code, 400)
        self.assertIn('email', self.error(response)['details'])

    def test_weak_password_is_refused(self):
        response = self.register(password='123')
        self.assertEqual(response.status_code, 400)
        self.assertEqual(self.error(response)['message'], 'Some fields are not valid.')


class VerifyAndLoginTests(APITestCase):
    def setUp(self):
        super().setUp()
        self.client.post(reverse('register'), {'email': 'amina@example.com', 'password': PASSWORD}, format='json')
        self.code = last_code()

    def login(self, password=PASSWORD):
        return self.client.post(reverse('login'), {'email': 'AMINA@example.com', 'password': password}, format='json')

    def verify(self, code):
        return self.client.post(reverse('verify-email'), {'email': 'amina@example.com', 'code': code}, format='json')

    def test_unverified_user_cannot_log_in(self):
        response = self.login()
        self.assertEqual(response.status_code, 401)
        self.assertEqual(self.error(response)['message'], 'Verify your email before signing in.')

    def test_wrong_code_counts_attempts_and_locks_after_the_limit(self):
        wrong = '000000' if self.code != '000000' else '111111'
        with mock.patch.dict(ScopedRateThrottle.THROTTLE_RATES, {'otp': '100/minute'}):
            for _ in range(5):
                self.assertEqual(self.verify(wrong).status_code, 400)
            response = self.verify(self.code)
        self.assertEqual(response.status_code, 400)
        self.assertIn('Too many wrong tries', str(self.error(response)['details']))

    def test_code_checks_are_rate_limited(self):
        codes = [self.verify('000000').status_code for _ in range(6)]
        self.assertEqual(codes[-1], 429)

    def test_expired_code_is_refused(self):
        EmailCode.objects.update(expires_at=timezone.now() - timedelta(seconds=1))
        response = self.verify(self.code)
        self.assertEqual(response.status_code, 400)
        self.assertIn('expired', str(self.error(response)['details']))

    def test_correct_code_verifies_and_returns_tokens(self):
        response = self.verify(self.code)
        self.assertEqual(response.status_code, 200)
        self.assertIn('access', response.json())
        self.assertTrue(User.objects.get().is_verified)
        # The code cannot be used twice.
        self.assertEqual(self.verify(self.code).status_code, 400)

    def test_verified_user_logs_in_and_gets_their_profile(self):
        self.verify(self.code)
        response = self.login()
        self.assertEqual(response.status_code, 200)
        body = response.json()
        self.assertEqual(body['user']['email'], 'amina@example.com')
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {body["access"]}')
        self.assertEqual(self.client.get(reverse('me')).json()['email'], 'amina@example.com')

    def test_wrong_password_gives_one_message(self):
        self.verify(self.code)
        response = self.login('nope-nope-1')
        self.assertEqual(response.status_code, 401)
        self.assertEqual(self.error(response)['message'], 'The email or password is not correct.')

    def test_resend_waits_for_the_cooldown_then_replaces_the_code(self):
        url = reverse('resend-code')
        response = self.client.post(url, {'email': 'amina@example.com'}, format='json')
        self.assertEqual(response.status_code, 429)
        EmailCode.objects.update(created_at=timezone.now() - timedelta(minutes=2))
        self.assertEqual(self.client.post(url, {'email': 'amina@example.com'}, format='json').status_code, 200)
        new_code = last_code()
        if new_code != self.code:
            self.assertEqual(self.verify(self.code).status_code, 400)
        self.assertEqual(self.verify(new_code).status_code, 200)

    def test_resend_for_unknown_email_answers_the_same_and_sends_nothing(self):
        sent = len(mail.outbox)
        response = self.client.post(reverse('resend-code'), {'email': 'ghost@example.com'}, format='json')
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(mail.outbox), sent)


class TokenTests(APITestCase):
    def setUp(self):
        super().setUp()
        self.user = self.make_user()
        response = self.client.post(reverse('login'), {'email': self.user.email, 'password': PASSWORD}, format='json')
        self.tokens = response.json()

    def bearer(self):
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {self.tokens["access"]}')

    def test_refresh_gives_a_new_access_token(self):
        response = self.client.post(reverse('token-refresh'), {'refresh': self.tokens['refresh']}, format='json')
        self.assertEqual(response.status_code, 200)
        self.assertIn('access', response.json())

    def test_logout_blacklists_the_refresh_token(self):
        self.bearer()
        response = self.client.post(reverse('logout'), {'refresh': self.tokens['refresh']}, format='json')
        self.assertEqual(response.status_code, 205)
        self.logout()
        response = self.client.post(reverse('token-refresh'), {'refresh': self.tokens['refresh']}, format='json')
        self.assertEqual(response.status_code, 401)

    def test_logout_needs_sign_in_and_own_token(self):
        self.assertEqual(self.client.post(reverse('logout'), {'refresh': self.tokens['refresh']}).status_code, 401)
        other = self.make_user('other@example.com')
        self.auth(other)
        response = self.client.post(reverse('logout'), {'refresh': self.tokens['refresh']}, format='json')
        self.assertEqual(response.status_code, 400)

    def test_unauthenticated_errors_use_the_error_shape(self):
        response = self.client.get(reverse('me'))
        self.assertEqual(response.status_code, 401)
        self.assertEqual(set(self.error(response)), {'status', 'message', 'details'})

    def test_login_is_rate_limited(self):
        with mock.patch.dict(ScopedRateThrottle.THROTTLE_RATES, {'auth': '2/minute'}):
            data = {'email': self.user.email, 'password': 'wrong-pass-1'}
            codes = [self.client.post(reverse('login'), data, format='json').status_code for _ in range(3)]
        self.assertEqual(codes[-1], 429)


class PasswordTests(APITestCase):
    def setUp(self):
        super().setUp()
        self.user = self.make_user()

    def test_reset_with_code_changes_password_and_signs_out_everywhere(self):
        old = self.client.post(reverse('login'), {'email': self.user.email, 'password': PASSWORD}, format='json').json()
        self.client.post(reverse('password-reset'), {'email': self.user.email}, format='json')
        data = {'email': self.user.email, 'code': last_code(), 'new_password': 'Brand-new-pass9'}
        response = self.client.post(reverse('password-reset-confirm'), data, format='json')
        self.assertEqual(response.status_code, 200)
        login = self.client.post(reverse('login'), {'email': self.user.email, 'password': 'Brand-new-pass9'}, format='json')
        self.assertEqual(login.status_code, 200)
        refresh = self.client.post(reverse('token-refresh'), {'refresh': old['refresh']}, format='json')
        self.assertEqual(refresh.status_code, 401)

    def test_reset_for_unknown_email_reveals_nothing(self):
        response = self.client.post(reverse('password-reset'), {'email': 'ghost@example.com'}, format='json')
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(mail.outbox), 0)

    def test_change_password_checks_the_current_one(self):
        self.auth(self.user)
        url = reverse('change-password')
        bad = self.client.post(url, {'current_password': 'wrong', 'new_password': 'Brand-new-pass9'}, format='json')
        self.assertEqual(bad.status_code, 400)
        good = self.client.post(url, {'current_password': PASSWORD, 'new_password': 'Brand-new-pass9'}, format='json')
        self.assertEqual(good.status_code, 200)
        self.user.refresh_from_db()
        self.assertTrue(self.user.check_password('Brand-new-pass9'))


class MeTests(APITestCase):
    def test_update_profile_but_not_email_or_role(self):
        user = self.make_user()
        self.auth(user)
        response = self.client.patch(reverse('me'), {'first_name': 'Noor', 'email': 'x@x.com', 'role': 'admin'}, format='json')
        self.assertEqual(response.status_code, 200)
        user.refresh_from_db()
        self.assertEqual((user.first_name, user.email, user.role), ('Noor', 'customer@example.com', 'customer'))

    def test_delete_account_deactivates_it(self):
        user = self.make_user()
        self.auth(user)
        self.assertEqual(self.client.delete(reverse('me')).status_code, 204)
        user.refresh_from_db()
        self.assertFalse(user.is_active)
        login = self.client.post(reverse('login'), {'email': user.email, 'password': PASSWORD}, format='json')
        self.assertEqual(login.status_code, 401)
