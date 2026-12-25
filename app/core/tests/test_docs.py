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

    def test_docs_pages_load_fixed_script_versions(self):
        # ReDoc 3 does not run from a plain <script> tag, so "latest" gave a blank page.
        redoc = self.client.get('/redoc/').content.decode()
        self.assertIn('redoc@2.5.4/bundles/redoc.standalone.js', redoc)
        swagger = self.client.get('/swagger/').content.decode()
        self.assertIn('swagger-ui-dist@5.36.0/swagger-ui-bundle.js', swagger)
        self.assertNotIn('@latest/bundles', redoc)
