from django.contrib.auth import get_user_model
from django.db.models import Exists, OuterRef
from rest_framework import viewsets
from rest_framework.permissions import SAFE_METHODS, IsAuthenticated

from accounts.permissions import IsCoordinator
from notifications.services import notify, notify_section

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

    def tell(self, item, action, section=None):
        kind = "Exam" if isinstance(item, Exam) else "Class"
        target_section = section if section is not None else item.section
        notify_section(target_section, f"{kind} {action}: {item.course.title}"[:255])

    def tell_staff(self, item, action, old_teacher=None):
        # the instructors concerned, and the other coordinators
        if isinstance(item, Exam):
            kind = "Exam"
            ids = set(ClassSession.objects.filter(
                course=item.course, section=item.section
            ).values_list("instructor", flat=True))
        else:
            kind = "Class"
            ids = {item.instructor_id, old_teacher}
        users = get_user_model().objects
        staff = users.filter(pk__in=ids - {None}) | users.filter(role="coordinator")
        text = f"{kind} {action}: {item.course.title} (Section {item.section.name})"
        notify(staff.exclude(pk=self.request.user.pk), text)

    def perform_create(self, serializer):
        item = serializer.save()
        self.tell(item, "added")
        self.tell_staff(item, "added")

    def perform_update(self, serializer):
        old_section = serializer.instance.section
        old_teacher = getattr(serializer.instance, "instructor_id", None)
        item = serializer.save()
        self.tell_staff(item, "changed", old_teacher)
        self.tell(item, "changed", old_section)
        if item.section_id != old_section.pk:
            self.tell(item, "changed")

    def perform_destroy(self, instance):
        self.tell(instance, "cancelled")
        self.tell_staff(instance, "cancelled")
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
        if user.role == "coordinator":
            return classes
        return classes.none()


class ExamViewSet(CoordinatorWrites):
    serializer_class = ExamSerializer

    def get_queryset(self):
        exams = Exam.objects.select_related("course", "section", "room")
        user = self.request.user
        if user.role == "student":
            return exams.filter(section=user.section)
        if user.role == "instructor":
            taught_course_section = ClassSession.objects.filter(
                instructor=user,
                course_id=OuterRef("course_id"),
                section_id=OuterRef("section_id"),
            )
            return exams.filter(Exists(taught_course_section))
        if user.role == "coordinator":
            return exams
        return exams.none()
