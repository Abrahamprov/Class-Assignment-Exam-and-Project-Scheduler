from django.conf import settings
from django.db import models


class Assignment(models.Model):
    course = models.ForeignKey("schedule.Course", on_delete=models.PROTECT)
    section = models.ForeignKey("schedule.Section", on_delete=models.PROTECT)
    created_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT)
    title = models.CharField(max_length=150)
    description = models.TextField(blank=True)
    deadline = models.DateTimeField()

    class Meta:
        ordering = ["deadline", "pk"]

    def __str__(self):
        return self.title


class AssignmentStatus(models.Model):
    assignment = models.ForeignKey(
        Assignment, on_delete=models.CASCADE, related_name="statuses"
    )
    student = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    done = models.BooleanField(default=False)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["assignment", "student"], name="one_status_per_student"
            )
        ]

    def __str__(self):
        return f"{self.student} - {self.assignment}: {'done' if self.done else 'not done'}"
