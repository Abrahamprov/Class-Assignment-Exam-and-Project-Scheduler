from types import SimpleNamespace

from django.contrib.auth.models import AnonymousUser
from django.test import SimpleTestCase

from .models import User
from .permissions import IsCoordinator, IsInstructorOrCoordinator


def allowed(permission, user):
    return permission().has_permission(SimpleNamespace(user=user), None)


class RolePermissionTests(SimpleTestCase):
    def test_correct_role_is_allowed(self):
        self.assertTrue(allowed(IsCoordinator, User(role="coordinator")))
        self.assertTrue(allowed(IsInstructorOrCoordinator, User(role="instructor")))

    def test_wrong_role_is_refused(self):
        self.assertFalse(allowed(IsCoordinator, User(role="student")))

    def test_logged_out_user_is_refused(self):
        self.assertFalse(allowed(IsCoordinator, AnonymousUser()))
