from django.test import TestCase
from rest_framework.test import APIClient

from accounts.models import User
from schedule.models import Section


class FirstLogin(TestCase):
    def test_must_change_first_password(self):
        s = Section.objects.create(name="A", department="SE", year=3)
        User.objects.create_user(
            "NSR/091/17", password="Given-pass-91", role="student",
            section=s, must_change_password=True,
        )
        c = APIClient()
        r = c.post("/api/auth/login/", {"username": "NSR/091/17", "password": "Given-pass-91"})
        c.credentials(HTTP_AUTHORIZATION=f"Token {r.data['token']}")
        self.assertEqual(c.get("/api/classes/").status_code, 403)
        same = {"old": "Given-pass-91", "new": "Given-pass-91"}
        self.assertEqual(c.post("/api/auth/password/", same).status_code, 400)
        r = c.post("/api/auth/password/", {"old": "Given-pass-91", "new": "Blue-River-42x"})
        c.credentials(HTTP_AUTHORIZATION=f"Token {r.data['token']}")
        self.assertEqual(c.get("/api/classes/").status_code, 200)
