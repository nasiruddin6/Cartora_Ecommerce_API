from django.test import TestCase
from django.urls import reverse
from rest_framework.exceptions import NotFound, ValidationError

from app.core.exceptions import api_exception_handler


class HealthTests(TestCase):
    def test_health_reports_database_ok(self):
        response = self.client.get(reverse('health'))
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), {'status': 'ok', 'database': 'ok'})


class ErrorShapeTests(TestCase):
    def test_detail_errors_become_a_message(self):
        response = api_exception_handler(NotFound('No such product.'), {})
        self.assertEqual(response.data, {'error': {'status': 404, 'message': 'No such product.', 'details': None}})

    def test_field_errors_keep_their_details(self):
        response = api_exception_handler(ValidationError({'email': ['This field is required.']}), {})
        self.assertEqual(response.status_code, 400)
        self.assertEqual(response.data['error']['details'], {'email': ['This field is required.']})

    def test_list_errors_get_the_generic_message(self):
        response = api_exception_handler(ValidationError(['bad']), {})
        self.assertEqual(response.data['error']['message'], 'Some fields are not valid.')
