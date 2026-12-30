from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    class Role(models.TextChoices):
        STUDENT = "student", "Student"
        INSTRUCTOR = "instructor", "Instructor"
        COORDINATOR = "coordinator", "Coordinator"
        ADMIN = "admin", "Admin"

    role = models.CharField(
        max_length=20, choices=Role.choices, default=Role.STUDENT
    )
    section = models.ForeignKey(
        "schedule.Section",
        on_delete=models.PROTECT,
        null=True,
        blank=True,
        related_name="students",
    )

    REQUIRED_FIELDS = AbstractUser.REQUIRED_FIELDS + ["role"]