import shutil
import tempfile
from io import StringIO

from django.core.management import CommandError, call_command
from django.test import override_settings
from django.urls import reverse

from app.core.testing import APITestCase

TEMP_MEDIA = tempfile.mkdtemp(prefix='cartora-test-media-')


@override_settings(MEDIA_ROOT=TEMP_MEDIA)
class SeedDemoTests(APITestCase):
    def test_seed_fills_an_empty_database_once(self):
        out = StringIO()
        call_command('seed_demo', stdout=out)
        self.assertIn('(shown once)', out.getvalue())
        products = self.client.get(reverse('product-list')).json()
        self.assertEqual(len(products), 23)
        self.assertTrue(all(p['image'] for p in products))
        self.assertGreater(len(self.client.get(reverse('product-flash-sales')).json()), 0)
        jacket = self.client.get(reverse('product-detail', args=['mens-bomber-jacket'])).json()
        self.assertEqual(jacket['options']['Size'], ['XS', 'S', 'M', 'L', 'XL', '2XL'])
        self.assertEqual(jacket['stock'], 10)
        with self.assertRaises(CommandError):
            call_command('seed_demo', stdout=StringIO())


def tearDownModule():
    shutil.rmtree(TEMP_MEDIA, ignore_errors=True)
