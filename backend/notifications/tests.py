from datetime import timedelta

from django.utils import timezone
from rest_framework.test import APITestCase

from accounts.models import User
from schedule.models import ClassSession, Course, Room, Section
from tracking.models import Project


class NewApiTests(APITestCase):
    def setUp(self):
        sec = Section.objects.create(name="A", department="SE", year=3)
        self.course = Course.objects.create(code="C1", title="Tools")
        room = Room.objects.create(name="R1", capacity=40)
        self.teacher = User.objects.create(username="t", role="instructor")
        self.student = User.objects.create(username="s", role="student", section=sec)
        self.other = User.objects.create(username="o", role="student")
        ClassSession.objects.create(course=self.course, section=sec, room=room,
                                    instructor=self.teacher, day="MON",
                                    start_time="08:00", end_time="09:00")

    def make(self, members):
        self.client.force_authenticate(self.teacher)
        return self.client.post("/api/projects/", {
            "course": self.course.pk, "title": "Demo", "members": members,
            "deadline": (timezone.now() + timedelta(hours=5)).isoformat(),
        }, format="json")

    def test_outsider_cannot_be_member(self):
        self.assertEqual(self.make([self.other.pk]).status_code, 400)

    def test_project_task_and_reminder(self):
        pk = self.make([self.student.pk]).data["id"]
        self.client.force_authenticate(self.student)
        task = self.client.post("/api/tasks/", {
            "project": pk, "owner": self.student.pk, "title": "UI"}, format="json")
        self.assertEqual(task.status_code, 201)
        done = self.client.patch(f"/api/tasks/{task.data['id']}/", {"status": "done"}, format="json")
        self.assertEqual(done.data["status"], "done")
        self.client.get("/api/notifications/")
        data = self.client.get("/api/notifications/").data
        # one "New project" notice and one reminder
        self.assertEqual(len(data), 2)
        for n in data:
            self.client.patch(f"/api/notifications/{n['id']}/", {"is_read": True}, format="json")
        self.assertEqual(self.client.get("/api/dashboard/").data["unread_notifications"], 0)

    def test_outsider_sees_nothing(self):
        self.make([self.student.pk])
        self.client.force_authenticate(self.other)
        self.assertEqual(self.client.get("/api/projects/").data, [])
