from rest_framework.test import APITestCase

from .models import User


class UserListTests(APITestCase):
    def setUp(self):
        self.teacher = User.objects.create_user("teacher", role="instructor")
        self.student = User.objects.create_user("student", role="student")

    def test_instructor_gets_students(self):
        self.client.force_authenticate(self.teacher)
        response = self.client.get("/api/users/?role=student")
        self.assertEqual(response.data, [{"id": self.student.id, "full_name": "student"}])

    def test_student_is_refused(self):
        self.client.force_authenticate(self.student)
        response = self.client.get("/api/users/?role=student")
        self.assertEqual(response.status_code, 403)

    def test_bad_role_is_rejected(self):
        self.client.force_authenticate(self.teacher)
        response = self.client.get("/api/users/?role=admin")
        self.assertEqual(response.status_code, 400)
