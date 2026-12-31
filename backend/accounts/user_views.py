from rest_framework.exceptions import ValidationError
from rest_framework.generics import ListAPIView

from .models import User
from .permissions import IsInstructorOrCoordinator
from .serializers import UserOptionSerializer


class UserListView(ListAPIView):
    permission_classes = [IsInstructorOrCoordinator]
    serializer_class = UserOptionSerializer
    pagination_class = None

    def get_queryset(self):
        role = self.request.query_params.get("role")
        if role not in ("student", "instructor"):
            raise ValidationError({"role": "Use role=student or role=instructor."})
        return User.objects.filter(role=role, is_active=True).order_by(
            "first_name", "last_name", "username"
        )
