import csv
import os
import secrets

from django.core.management.base import BaseCommand

from accounts.models import User
from schedule.models import Section


class Command(BaseCommand):
    help = "Create student accounts from a CSV file."

    def add_arguments(self, p):
        p.add_argument("file")

    def handle(self, *args, **opt):
        new = {}

        with open(opt["file"], newline="", encoding="utf-8-sig") as f:
            for r in csv.DictReader(f):
                u = r["username"].strip()
                if not u or User.objects.filter(username=u).exists():
                    self.stdout.write(f"Skipped: {u or 'empty username'}")
                    continue

                s, _ = Section.objects.get_or_create(
                    name=r["section"].strip(),
                    department=r["department"].strip(),
                    year=int(r["year"]),
                )
                pw = secrets.token_urlsafe(8)
                User.objects.create_user(
                    username=u,
                    password=pw,
                    first_name=r["first_name"].strip(),
                    last_name=r["last_name"].strip(),
                    role="student",
                    section=s,
                    must_change_password=True,
                )
                new.setdefault(s, []).append([u, pw])

        os.makedirs("passwords", exist_ok=True)
        total = 0
        for s, rows in new.items():
            t = f"{s.department}_Y{s.year}_{s.name}".replace(" ", "_").replace("/", "-")
            name = f"passwords/{t}_{secrets.token_hex(3)}.csv"
            with open(name, "w", newline="") as f:
                w = csv.writer(f)
                w.writerow(["username", "password"])
                w.writerows(rows)
            self.stdout.write(f"Passwords saved in {name}")
            total += len(rows)

        self.stdout.write(f"Created {total} students.")
