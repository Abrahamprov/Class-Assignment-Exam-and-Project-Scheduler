from django.conf import settings
from django.db import models


class Section(models.Model):
    name = models.CharField(max_length=50)
    department = models.CharField(max_length=100)
    year = models.PositiveSmallIntegerField()

    class Meta:
        ordering = ["department", "year", "name"]

    def __str__(self):
        return f"{self.department} - Year {self.year} - {self.name}"


class Course(models.Model):
    code = models.CharField(max_length=20, unique=True)
    title = models.CharField(max_length=150)

    class Meta:
        ordering = ["code"]

    def __str__(self):
        return f"{self.code} - {self.title}"


class Room(models.Model):
    name = models.CharField(max_length=50, unique=True)
    capacity = models.PositiveIntegerField()

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return self.name

        

class ClassSession(models.Model):
    class Day(models.TextChoices):
        MON = "MON", "Monday"
        TUE = "TUE", "Tuesday"
        WED = "WED", "Wednesday"
        THU = "THU", "Thursday"
        FRI = "FRI", "Friday"
        SAT = "SAT", "Saturday"
        SUN = "SUN", "Sunday"

    course = models.ForeignKey(Course, on_delete=models.PROTECT, related_name="class_sessions")
    section = models.ForeignKey(Section, on_delete=models.PROTECT, related_name="class_sessions")
    instructor = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="class_sessions"
    )
    room = models.ForeignKey(Room, on_delete=models.PROTECT, related_name="class_sessions")
    day = models.CharField(max_length=3, choices=Day.choices)
    start_time = models.TimeField()
    end_time = models.TimeField()

    def __str__(self):
        return f"{self.course.code} {self.day} {self.start_time:%H:%M}-{self.end_time:%H:%M}"


class Exam(models.Model):
    course = models.ForeignKey(Course, on_delete=models.PROTECT, related_name="exams")
    section = models.ForeignKey(Section, on_delete=models.PROTECT, related_name="exams")
    room = models.ForeignKey(Room, on_delete=models.PROTECT, related_name="exams")
    date = models.DateField()
    start_time = models.TimeField()
    end_time = models.TimeField()

    class Meta:
        ordering = ["date", "start_time"]

    def __str__(self):
        return f"{self.course.code} exam {self.date} {self.start_time:%H:%M}"