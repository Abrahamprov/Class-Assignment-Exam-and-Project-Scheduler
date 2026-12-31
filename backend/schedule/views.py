from rest_framework import viewsets
from rest_framework.permissions import SAFE_METHODS, IsAuthenticated

from accounts.permissions import IsCoordinator
from notifications.services import notify_section

from .models import ClassSession, Course, Exam, Room, Section
from .serializers import (
    ClassSessionSerializer,
    CourseSerializer,
    ExamSerializer,
    RoomSerializer,
    SectionSerializer,
)


class CourseViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Course.objects.all()
    serializer_class = CourseSerializer


class SectionViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Section.objects.all()
    serializer_class = SectionSerializer


class RoomViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Room.objects.all()
    serializer_class = RoomSerializer


class CoordinatorWrites(viewsets.ModelViewSet):
    """Everyone logged in can read. Only coordinators can change."""

    def get_permissions(self):
        if self.request.method in SAFE_METHODS:
            return [IsAuthenticated()]
        return [IsCoordinator()]

    def tell(self, item, action):
        kind = "Exam" if isinstance(item, Exam) else "Class"
        notify_section(item.section, f"{kind} {action}: {item.course.title}"[:255])

    def perform_create(self, serializer):
        self.tell(serializer.save(), "added")

    def perform_update(self, serializer):
        self.tell(serializer.save(), "changed")

    def perform_destroy(self, instance):
        self.tell(instance, "cancelled")
        instance.delete()


class ClassSessionViewSet(CoordinatorWrites):
    serializer_class = ClassSessionSerializer

    def get_queryset(self):
        classes = ClassSession.objects.select_related(
            "course", "section", "instructor", "room"
        ).order_by("start_time", "pk")
        user = self.request.user
        if user.role == "student":
            return classes.filter(section=user.section)
        if user.role == "instructor":
            return classes.filter(instructor=user)
        return classes


class ExamViewSet(CoordinatorWrites):
    serializer_class = ExamSerializer

    def get_queryset(self):
        exams = Exam.objects.select_related("course", "section", "room")
        user = self.request.user
        if user.role == "student":
            return exams.filter(section=user.section)
        if user.role == "instructor":
            taught = ClassSession.objects.filter(instructor=user)
            return exams.filter(course__in=taught.values("course"))
        return exams
