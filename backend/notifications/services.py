from django.contrib.auth import get_user_model

from .models import Notification


def notify_section(section, message):
    """Create one notification for each student in the section."""
    students = get_user_model().objects.filter(role="student", section=section)
    Notification.objects.bulk_create(
        [Notification(user=student, message=message) for student in students]
    )