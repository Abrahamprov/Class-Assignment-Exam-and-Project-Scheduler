from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.permissions import SAFE_METHODS, IsAuthenticated
from rest_framework.response import Response

from accounts.permissions import IsInstructor, IsStudent

from .models import Assignment, AssignmentStatus
from .serializers import AssignmentSerializer, StatusSerializer


class AssignmentViewSet(viewsets.ModelViewSet):
    serializer_class = AssignmentSerializer

    def get_permissions(self):
        if self.action == "set_status":
            return [IsStudent()]
        if self.request.method in SAFE_METHODS:
            return [IsAuthenticated()]
        return [IsInstructor()]

    def get_queryset(self):
        items = Assignment.objects.select_related("course", "section")
        user = self.request.user
        if user.role == "student":
            return items.filter(section=user.section)
        if user.role == "instructor":
            return items.filter(created_by=user)
        return items.none()

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)

    @action(detail=True, methods=["patch"], url_path="status")
    def set_status(self, request, pk=None):
        form = StatusSerializer(data=request.data)
        form.is_valid(raise_exception=True)
        AssignmentStatus.objects.update_or_create(
            assignment=self.get_object(),
            student=request.user,
            defaults=form.validated_data,
        )
        return Response(form.validated_data)
