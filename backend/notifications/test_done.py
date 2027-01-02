from datetime import timedelta

from django.test import TestCase
from django.utils import timezone
from rest_framework.test import APIClient

from accounts.models import User
from schedule.models import Course, Section
from tracking.models import Assignment, AssignmentStatus


class DoneTest(TestCase):
    def test_classmate_done_does_not_hide_work(self):
        s = Section.objects.create(name="A", department="SE", year=3)
        c = Course.objects.create(code="X", title="X")
        a = User.objects.create_user("a", password="x", role="student", section=s)
        b = User.objects.create_user("b", password="x", role="student", section=s)
        w = Assignment.objects.create(
            course=c, section=s, created_by=a, title="hw",
            deadline=timezone.now() + timedelta(hours=5),
        )
        AssignmentStatus.objects.create(assignment=w, student=a, done=False)
        AssignmentStatus.objects.create(assignment=w, student=b, done=True)
        api = APIClient()
        api.force_authenticate(a)
        d = api.get("/api/dashboard/").data
        self.assertEqual(len(d["upcoming_assignments"]), 1)
        self.assertEqual(d["unread_notifications"], 1)
