
import os
from datetime import timedelta

from django.core.management.base import BaseCommand, CommandError
from django.db import transaction
from django.utils import timezone

from accounts.models import User
from sample_data import (
    ASSIGNMENT_STATUSES, ASSIGNMENTS, CLASSES, COURSES, EXAMS, ROOMS,
    SECTIONS, USERS,
)
from schedule.models import ClassSession, Course, Exam, Room, Section
from tracking.models import Assignment, AssignmentStatus


class Command(BaseCommand):
    help = "Load sample users, timetable, exams and assignments."

    @transaction.atomic
    def handle(self, *args, **options):
        password = os.environ.get("SAMPLE_PASSWORD")
        if not password:
            raise CommandError("Set SAMPLE_PASSWORD first.")

        sections = {}
        for data in SECTIONS:
            section, _ = Section.objects.get_or_create(**data)
            sections[data["name"]] = section

        users = {}

        for data in USERS:
            user, _ = User.objects.update_or_create(
                username=data["username"],
                defaults={
                    "first_name": data["first_name"],
                    "last_name": data["last_name"],
                    "role": data["role"],
                    "section": sections.get(data["section"]),
                    "is_staff": data["role"] == "admin",
                    "is_superuser": data["role"] == "admin",
                },
            )
            user.set_password(password)
            user.save()
            users[user.username] = user

        courses = {
            d["code"]: Course.objects.get_or_create(
                code=d["code"], defaults=d
            )[0]
            for d in COURSES
        }

        rooms = {
            d["name"]: Room.objects.get_or_create(
                name=d["name"], defaults=d
            )[0]
            for d in ROOMS
        }

        for d in CLASSES:
            ClassSession.objects.get_or_create(
                day=d["day"],
                start_time=d["start_time"],
                section=sections[d["section"]],
                defaults={
                    "end_time": d["end_time"],
                    "course": courses[d["course"]],
                    "instructor": users[d["instructor"]],
                    "room": rooms[d["room"]],
                },
            )

        today = timezone.localdate()

        for d in EXAMS:
            Exam.objects.get_or_create(
                course=courses[d["course"]],
                section=sections[d["section"]],
                defaults={
                    "date": today + timedelta(days=d["in_days"]),
                    "start_time": d["start_time"],
                    "end_time": d["end_time"],
                    "room": rooms[d["room"]],
                },
            )

        assignments = {}

        for d in ASSIGNMENTS:
            assignments[d["title"]] = Assignment.objects.get_or_create(
                title=d["title"],
                section=sections[d["section"]],
                defaults={
                    "description": d["description"],
                    "course": courses[d["course"]],
                    "created_by": users[d["created_by"]],
                    "deadline": timezone.now() + timedelta(
                        hours=d["due_in_hours"]
                    ),
                },
            )[0]

        for d in ASSIGNMENT_STATUSES:
            AssignmentStatus.objects.update_or_create(
                assignment=assignments[d["assignment"]],
                student=users[d["student"]],
                defaults={"done": d["done"]},
            )

        self.stdout.write(
            f"Loaded {len(sections)} sections, {len(USERS)} users, "
            f"{len(COURSES)} courses, {len(CLASSES)} classes, "
            f"{len(EXAMS)} exams and {len(ASSIGNMENTS)} assignments."
        )
