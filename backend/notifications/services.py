from datetime import datetime

from django.contrib.auth import get_user_model
from django.utils import timezone

from schedule.models import Exam
from tracking.models import Assignment, AssignmentStatus

from .models import Notification
from .reminder_utils import EAT, is_due_soon, reminder_key


def notify_section(section, message):
    """Create one notification for each student in the section."""
    students = get_user_model().objects.filter(role="student", section=section)
    Notification.objects.bulk_create(
        [Notification(user=student, message=message) for student in students]
    )

def notify(users, message):
    """Create one notification for each user given."""
    Notification.objects.bulk_create(
        [Notification(user=u, message=message[:255]) for u in users]
    )


def make_reminders(user):
    """Add missing reminders for a student's work due within 24 hours."""
    if user.role != "student":
        return
    now = timezone.now()
    items = []
    for e in Exam.objects.filter(section=user.section).select_related("course"):
        due = datetime.combine(e.date, e.start_time, tzinfo=EAT)
        items.append(("exam", e.pk, e.course.title, due))
    todo = Assignment.objects.filter(section=user.section).exclude(
        pk__in=AssignmentStatus.objects.filter(student=user, done=True).values("assignment")
    )
    for a in todo:
        items.append(("assignment", a.pk, a.title, a.deadline))
    for p in user.projects.all():
        items.append(("project", p.pk, p.title, p.deadline))
    for kind, pk, title, due in items:
        if is_due_soon(due, now):
            key = reminder_key(kind, pk, due)
            if not Notification.objects.filter(user=user, message__startswith=key).exists():
                Notification.objects.create(user=user, message=key + title)
