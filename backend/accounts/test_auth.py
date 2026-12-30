from rest_framework.test import APITestCase

from .models import User


class AuthApiTests(APITestCase):
    def setUp(self):
        User.objects.create_user("sara", password="Test-pass-123")

    def login(self, password="Test-pass-123"):
        return self.client.post(
            "/api/auth/login/",
            {"username": "sara", "password": password},
            format="json",
        )

    def test_login_me_logout(self):
        response = self.login()
        self.assertEqual(response.status_code, 200)
        self.client.credentials(HTTP_AUTHORIZATION=f"Token {response.data['token']}")
        self.assertEqual(self.client.get("/api/auth/me/").data["username"], "sara")
        self.assertEqual(self.client.post("/api/auth/logout/").status_code, 204)
        self.assertEqual(self.client.get("/api/auth/me/").status_code, 401)

    def test_wrong_password_is_refused(self):
        self.assertEqual(self.login("wrong").status_code, 400)

    def test_me_needs_login(self):
        self.assertEqual(self.client.get("/api/auth/me/").status_code, 401)
