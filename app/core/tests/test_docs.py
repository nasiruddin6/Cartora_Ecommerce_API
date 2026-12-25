from django.test import TestCase


class DocsTests(TestCase):
    def test_schema_swagger_and_redoc_are_served(self):
        schema = self.client.get('/schema/')
        self.assertEqual(schema.status_code, 200)
        self.assertIn(b'/api/auth/login/', schema.content)
        self.assertIn(b'jwtAuth', schema.content)
        for url in ('/swagger/', '/redoc/'):
            with self.subTest(url):
                self.assertEqual(self.client.get(url).status_code, 200)
