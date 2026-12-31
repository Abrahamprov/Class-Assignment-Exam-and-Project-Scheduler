from django.test import SimpleTestCase


class CorsTests(SimpleTestCase):
    def preflight(self, origin):
        return self.client.options(
            "/api/auth/login/",
            HTTP_ORIGIN=origin,
            HTTP_ACCESS_CONTROL_REQUEST_METHOD="POST",
        )

    def test_frontend_is_allowed(self):
        response = self.preflight("http://localhost:5173")
        self.assertEqual(
            response.headers.get("access-control-allow-origin"),
            "http://localhost:5173",
        )
        self.assertIn("authorization", response.headers["access-control-allow-headers"])

    def test_other_site_is_not_allowed(self):
        response = self.preflight("http://evil.example")
        self.assertNotIn("access-control-allow-origin", response.headers)
