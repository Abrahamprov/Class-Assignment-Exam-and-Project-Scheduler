from rest_framework.permissions import BasePermission


class RolePermission(BasePermission):
    """Allow only logged-in users whose role is in allowed_roles."""

    allowed_roles = ()

    def has_permission(self, request, view):
        user = request.user
        return bool(
            user
            and user.is_authenticated
            and user.role in self.allowed_roles
        )


class IsStudent(RolePermission):
    allowed_roles = ("student",)


class IsInstructor(RolePermission):
    allowed_roles = ("instructor",)


class IsCoordinator(RolePermission):
    allowed_roles = ("coordinator",)


class IsInstructorOrCoordinator(RolePermission):
    allowed_roles = ("instructor", "coordinator")
