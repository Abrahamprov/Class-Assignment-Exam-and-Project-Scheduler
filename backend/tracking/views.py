from rest_framework import mixins, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import SAFE_METHODS, IsAuthenticated
from rest_framework.response import Response

from accounts.permissions import IsInstructor, IsStudent
from notifications.services import notify, notify_section

from .models import Assignment, AssignmentStatus, Project, Task
from .serializers import (
    AssignmentSerializer,
    ProjectSerializer,
    StatusSerializer,
    TaskSerializer,
)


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
        a = serializer.save(created_by=self.request.user)
        notify_section(a.section, f"New assignment: {a.title}"[:255])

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


def my_projects(user):
    if user.role == "student":
        return Project.objects.filter(members=user)
    if user.role == "instructor":
        return Project.objects.filter(created_by=user)
    return Project.objects.none()


class ProjectViewSet(viewsets.ModelViewSet):
    serializer_class = ProjectSerializer

    def get_permissions(self):
        if self.request.method in SAFE_METHODS:
            return [IsAuthenticated()]
        return [IsInstructor()]

    def get_queryset(self):
        return my_projects(self.request.user)

    def perform_create(self, serializer):
        p = serializer.save(created_by=self.request.user)
        notify(p.members.all(), f"New project: {p.title}")

    def perform_update(self, serializer):
        old = list(serializer.instance.members.values_list("pk", flat=True))
        p = serializer.save()
        notify(p.members.exclude(pk__in=old), f"You were added to project: {p.title}")


class TaskViewSet(mixins.CreateModelMixin, mixins.UpdateModelMixin, viewsets.GenericViewSet):
    serializer_class = TaskSerializer
    http_method_names = ["post", "patch", "options"]

    def get_queryset(self):
        return Task.objects.filter(project__in=my_projects(self.request.user))
