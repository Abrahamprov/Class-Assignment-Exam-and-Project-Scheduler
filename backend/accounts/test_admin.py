from django.contrib.admin.sites import AdminSite
from django.test import RequestFactory, TestCase

from schedule.admin import ClassSessionAdmin, CourseAdmin
from schedule.models import ClassSession, Course

from .admin import SchedulerUserCreationForm, UserAdmin
from .models import User


class SchedulerAdminTests(TestCase):
    def setUp(self):
        self.factory = RequestFactory()
        self.site = AdminSite()
        self.role_admin = User.objects.create_user(
            "role-admin", role=User.Role.ADMIN, is_staff=True
        )
        self.coordinator = User.objects.create_user(
            "coordinator", role=User.Role.COORDINATOR, is_staff=True
        )
        self.user_admin = UserAdmin(User, self.site)
        self.course_admin = CourseAdmin(Course, self.site)
        self.class_admin = ClassSessionAdmin(ClassSession, self.site)

    def request_as(self, user):
        request = self.factory.get("/admin/")
        request.user = user
        return request

    def test_role_admin_can_manage_setup_but_only_view_schedule(self):
        request = self.request_as(self.role_admin)

        self.assertTrue(self.course_admin.has_add_permission(request))
        self.assertTrue(self.course_admin.has_change_permission(request))
        self.assertTrue(self.class_admin.has_view_permission(request))
        self.assertFalse(self.class_admin.has_add_permission(request))
        self.assertTrue(self.class_admin.has_change_permission(request))
        self.assertFalse(self.class_admin.has_delete_permission(request))

    def test_coordinator_cannot_access_django_admin_setup_or_schedule(self):
        request = self.request_as(self.coordinator)

        self.assertFalse(self.course_admin.has_module_permission(request))
        self.assertFalse(self.class_admin.has_module_permission(request))

    def test_user_admin_requires_student_section(self):
        form = SchedulerUserCreationForm(data={
            "username": "new-student",
            "first_name": "New",
            "last_name": "Student",
            "role": User.Role.STUDENT,
            "section": "",
            "password1": "A-reasonably-strong-password-2027!",
            "password2": "A-reasonably-strong-password-2027!",
        })

        self.assertFalse(form.is_valid())
        self.assertIn("section", form.errors)

