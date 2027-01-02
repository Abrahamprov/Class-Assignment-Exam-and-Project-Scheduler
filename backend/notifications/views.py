from django.utils import timezone
from datetime import timedelta

from django.db.models import Exists, OuterRef, Q
from rest_framework import mixins, viewsets
from rest_framework.response import Response
from rest_framework.decorators import action
from rest_framework.views import APIView

from schedule.models import ClassSession, Exam
from schedule.serializers import ClassSessionSerializer, ExamSerializer
from tracking.models import Assignment, AssignmentStatus
from tracking.serializers import AssignmentSerializer

from .models import Notification
from .serializers import NotificationSerializer
from .services import make_reminders


class NotificationViewSet(mixins.ListModelMixin, mixins.UpdateModelMixin, viewsets.GenericViewSet):
    serializer_class = NotificationSerializer
    http_method_names = ["get", "patch", "head", "options"]

    def get_queryset(self):
        return Notification.objects.filter(user=self.request.user)

    @action(detail=False)
    def unread(self, request):
        return Response({"count": self.get_queryset().filter(is_read=False).count()})

    def list(self, request, *args, **kwargs):
        make_reminders(request.user)
        return super().list(request, *args, **kwargs)


class DashboardView(APIView):
    def get(self, request):
        user = request.user
        make_reminders(user)
        today = timezone.localdate()
        classes = ClassSession.objects.none()
        exams = Exam.objects.none()
        work = Assignment.objects.none()
        if user.role == "student":
            classes = ClassSession.objects.filter(section=user.section)
            exams = Exam.objects.filter(section=user.section)
            work = Assignment.objects.filter(
                section=user.section, deadline__gte=timezone.now()
            ).exclude(pk__in=AssignmentStatus.objects.filter(student=user, done=True).values("assignment"))
        elif user.role == "instructor":
            classes = ClassSession.objects.filter(instructor=user)
            taught = classes.filter(course=OuterRef("course"), section=OuterRef("section"))
            exams = Exam.objects.filter(Exists(taught))
            work = Assignment.objects.filter(created_by=user, deadline__gte=timezone.now())
        elif user.role == "coordinator":
            classes = ClassSession.objects.all()
            exams = Exam.objects.all()
        day = today.strftime("%a").upper()
        context = {"request": request}
        next_class = None
        for n in range(1, 8):
            d = (today + timedelta(days=n)).strftime("%a").upper()
            c = classes.filter(day=d).order_by("start_time").first()
            if c:
                next_class = ClassSessionSerializer(c).data
                break
        s = user.section if user.role == "student" else None
        return Response({
            "my_section": f"{s.department} · Year {s.year} · Section {s.name}" if s else "",
            "classes_today": ClassSessionSerializer(
                classes.filter(day=day).order_by("start_time"), many=True
            ).data,
            "upcoming_exams": ExamSerializer(
                exams.filter(
                    Q(date__gt=today) | Q(date=today, end_time__gt=timezone.localtime().time())
                ).order_by("date", "start_time")[:5], many=True
            ).data,
            "next_class": next_class,
            "upcoming_assignments": AssignmentSerializer(work[:5], many=True, context=context).data,
            "unread_notifications": Notification.objects.filter(user=user, is_read=False).count(),
        })
