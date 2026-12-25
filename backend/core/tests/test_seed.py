from io import StringIO

from django.core.management import CommandError, call_command
from django.urls import reverse

from core.testing import APITestCase


class SeedDemoTests(APITestCase):
    def test_seed_fills_an_empty_database_once(self):
        out = StringIO()
        call_command('seed_demo', stdout=out)
        self.assertIn('Password (shown once):', out.getvalue())
        products = self.client.get(reverse('product-list')).json()
        self.assertEqual(len(products), 5)
        self.assertEqual(len(self.client.get(reverse('product-flash-sales')).json()), 2)
        with self.assertRaises(CommandError):
            call_command('seed_demo', stdout=StringIO())
