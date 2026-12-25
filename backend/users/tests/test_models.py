from django.contrib.auth import get_user_model
from django.db import IntegrityError
from django.test import TestCase

User = get_user_model()


class UserModelTests(TestCase):
    def test_new_user_is_an_unverified_customer(self):
        user = User.objects.create_user('Amina@Example.com', 'S3cure-pass!')
        self.assertEqual(user.email, 'amina@example.com')
        self.assertEqual(user.role, User.Role.CUSTOMER)
        self.assertFalse(user.is_verified)
        self.assertTrue(user.check_password('S3cure-pass!'))
        self.assertFalse(user.is_staff)

    def test_email_is_required(self):
        with self.assertRaises(ValueError):
            User.objects.create_user('', 'x')

    def test_email_is_unique_ignoring_case(self):
        User.objects.create_user('a@example.com', 'x')
        with self.assertRaises(IntegrityError):
            User.objects.create_user('A@example.com', 'x')

    def test_superuser_is_a_verified_admin(self):
        admin = User.objects.create_superuser('admin@example.com', 'x')
        self.assertTrue(admin.is_staff and admin.is_superuser and admin.is_verified)
        self.assertEqual(admin.role, User.Role.ADMIN)
