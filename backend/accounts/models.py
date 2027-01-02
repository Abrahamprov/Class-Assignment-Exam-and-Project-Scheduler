from django.contrib.auth.models import AbstractUser
from django.core.exceptions import ValidationError
from django.core.validators import RegexValidator
from django.db import models


class User(AbstractUser):
    class Role(models.TextChoices):
        STUDENT = "student", "Student"
        INSTRUCTOR = "instructor", "Instructor"
        COORDINATOR = "coordinator", "Coordinator"
        ADMIN = "admin", "Admin"

    # Same as Django's username, but "/" is allowed for IDs like NSR/091/17
    username = models.CharField(
        max_length=150,
        unique=True,
        validators=[RegexValidator(r"^[\w.@+/-]+$", "Use letters, numbers and @ . + - _ / only.")],
    )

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

    must_change_password = models.BooleanField(default=False)

    REQUIRED_FIELDS = AbstractUser.REQUIRED_FIELDS + ["role"]

    def clean(self):
        super().clean()
        if self.role == self.Role.STUDENT and self.section_id is None:
            raise ValidationError({"section": "Students must be assigned to a section."})
        if self.role != self.Role.STUDENT and self.section_id is not None:
            self.section = None