from datetime import timedelta

from django.test import TestCase
from django.utils import timezone
from rest_framework.test import APIClient

from accounts.models import User
from notifications.models import Notification
from schedule.models import Course, Room, Section


class NoticeTest(TestCase):
    def count(self, u):
        return Notification.objects.filter(user=u).count()

    def test_who_is_told(self):
        a = Section.objects.create(name="A", department="SE", year=3)
        b = Section.objects.create(name="B", department="SE", year=3)
        c = Course.objects.create(code="X", title="X")
        r = Room.objects.create(name="R", capacity=50)

        def user(name, role, s=None):
            return User.objects.create_user(name, password="x", role=role, section=s)

        i = user("i", "instructor")
        k = user("k", "coordinator")
        k2 = user("k2", "coordinator")
        s = user("s", "student", a)
        other = user("o", "student", b)

        s2 = user("s2", "student", a)

        api = APIClient()
        api.force_authenticate(k)
        api.post("/api/classes/", {
            "course": c.pk, "section": a.pk, "instructor": i.pk, "room": r.pk,
            "day": "MON", "start_time": "08:00", "end_time": "09:00",
        })
        self.assertEqual([self.count(u) for u in (s, i, k, k2, other)], [1, 1, 0, 1, 0])

        api.force_authenticate(i)
        due = (timezone.now() + timedelta(days=9)).isoformat()
        api.post("/api/assignments/", {
            "course": c.pk, "section": a.pk, "title": "hw", "deadline": due,
        })
        p = api.post("/api/projects/", {
            "course": c.pk, "title": "p", "deadline": due, "members": [s.pk],
        }, format="json").data
        self.assertEqual(self.count(s), 3)

        # only the newly added member is told
        api.patch(f"/api/projects/{p['id']}/", {"members": [s.pk, s2.pk]}, format="json")
        self.assertEqual([self.count(s), self.count(s2), self.count(other)], [3, 3, 0])
