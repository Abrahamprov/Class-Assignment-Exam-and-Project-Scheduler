from django.test import TestCase

from accounts.models import User
from schedule.models import Section


class AdminAdd(TestCase):
    def test_new_student_must_change_password(self):
        boss = User.objects.create_superuser("boss", password="x", role="admin")
        s = Section.objects.create(name="A", department="SE", year=3)
        self.client.force_login(boss)
        self.client.post("/admin/accounts/user/add/", {
            "username": "NSR/091/17", "role": "student", "section": s.pk,
            "is_active": "on", "usable_password": "true",
            "password1": "Given-pass-91", "password2": "Given-pass-91",
        })
        self.assertTrue(User.objects.get(username="NSR/091/17").must_change_password)
