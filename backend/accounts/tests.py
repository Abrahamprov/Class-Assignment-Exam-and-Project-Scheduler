from django.test import TestCase

from schedule.models import Section

from .models import User


class UserModelTests(TestCase):
    def test_student_with_section(self):
        section = Section.objects.create(name="A", department="Computer Science", year=3)
        user = User.objects.create_user(username="s1", password="test-pass-123", section=section)
        self.assertEqual(user.role, User.Role.STUDENT)
        self.assertEqual(section.students.get(), user)