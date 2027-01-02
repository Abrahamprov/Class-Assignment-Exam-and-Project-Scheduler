from datetime import time, timedelta

from django.test import TestCase
from django.utils import timezone
from rest_framework.test import APIClient

from accounts.models import User
from schedule.models import ClassSession, Course, Exam, Room, Section


class ExamRoom(TestCase):
    def setUp(self):
        self.s = Section.objects.create(name="A", department="SE", year=3)
        self.c = Course.objects.create(code="X", title="X")
        self.r = Room.objects.create(name="R", capacity=50)
        self.i = User.objects.create_user("i", password="x", role="instructor")
        k = User.objects.create_user("k", password="x", role="coordinator")
        self.api = APIClient()
        self.api.force_authenticate(k)
        self.d = timezone.localdate() + timedelta(days=7)
        self.day = self.d.strftime("%a").upper()

    def lesson(self):
        return {
            "course": self.c.pk, "section": self.s.pk, "instructor": self.i.pk,
            "room": self.r.pk, "day": self.day,
            "start_time": "08:00", "end_time": "10:00",
        }

    def exam(self):
        return Exam.objects.create(
            course=self.c, section=self.s, room=self.r, date=self.d,
            start_time=time(9), end_time=time(11),
        )

    def add_class(self):
        return ClassSession.objects.create(
            course=self.c, section=self.s, instructor=self.i, room=self.r,
            day=self.day, start_time=time(8), end_time=time(10),
        )

    def test_class_over_exam_is_blocked(self):
        self.exam()
        self.assertEqual(self.api.post("/api/classes/", self.lesson()).status_code, 400)

    def test_past_exam_does_not_block(self):
        self.d -= timedelta(days=14)
        self.exam()
        self.assertEqual(self.api.post("/api/classes/", self.lesson()).status_code, 201)

    def test_exam_over_class_is_blocked(self):
        self.add_class()
        data = {
            "course": self.c.pk, "section": self.s.pk, "room": self.r.pk,
            "date": str(self.d), "start_time": "09:00", "end_time": "11:00",
        }
        self.assertEqual(self.api.post("/api/exams/", data).status_code, 400)

    def test_old_overlap_can_be_edited(self):
        self.add_class()
        e = self.exam()
        other = Course.objects.create(code="Y", title="Y")
        url = f"/api/exams/{e.pk}/"
        self.assertEqual(self.api.patch(url, {"course": other.pk}).status_code, 200)
        self.assertEqual(self.api.patch(url, {"start_time": "09:30"}).status_code, 400)
