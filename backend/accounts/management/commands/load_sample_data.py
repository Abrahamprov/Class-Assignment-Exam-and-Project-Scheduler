import os

from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

from accounts.models import User
from sample_data import SECTIONS, USERS
from schedule.models import Section


class Command(BaseCommand):
    help = "Load sample sections and users."

    @transaction.atomic
    def handle(self, *args, **options):
        password = os.environ.get("SAMPLE_PASSWORD")
        if not password:
            raise CommandError("Set SAMPLE_PASSWORD first.")

        sections = {}
        for data in SECTIONS:
            section, _ = Section.objects.get_or_create(**data)
            sections[data["name"]] = section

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

        self.stdout.write(f"Loaded {len(sections)} sections and {len(USERS)} users.")
