from django.utils import timezone
from rest_framework.test import APITestCase

from accounts.models import User
from schedule.models import Course, Section

from .models import Assignment


class AssignmentTests(APITestCase):
    def test_student_marks_own_assignment_done(self):
        section = Section.objects.create(name="A", department="SE", year=3)
        course = Course.objects.create(code="C1", title="Course one")
        teacher = User.objects.create_user("teach", password="x", role="instructor")
        student = User.objects.create_user(
            "stud", password="x", role="student", section=section
        )
        item = Assignment.objects.create(
            course=course, section=section, created_by=teacher,
            title="Task", deadline=timezone.now(),
        )
        self.client.force_authenticate(student)
        self.assertFalse(self.client.get("/api/assignments/").data[0]["done"])
        url = f"/api/assignments/{item.pk}/status/"
        self.assertEqual(self.client.patch(url, {"done": True}, format="json").status_code, 200)
        self.assertTrue(self.client.get("/api/assignments/").data[0]["done"])
        self.assertEqual(self.client.delete(f"/api/assignments/{item.pk}/").status_code, 403)
