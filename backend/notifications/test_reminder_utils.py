from datetime import datetime, timedelta, timezone

from django.test import SimpleTestCase

from .reminder_utils import EAT, is_due_soon, reminder_key


class ReminderUtilsTests(SimpleTestCase):
    now = datetime(2026, 12, 31, 12, 0, tzinfo=EAT)

    def test_24_hour_window(self):
        self.assertTrue(is_due_soon(self.now + timedelta(hours=24), self.now))
        self.assertFalse(is_due_soon(self.now + timedelta(hours=25), self.now))
        self.assertFalse(is_due_soon(self.now, self.now))

    def test_same_moment_gives_same_key(self):
        utc = self.now.astimezone(timezone.utc)
        self.assertEqual(
            reminder_key("exam", 1, self.now), reminder_key("exam", 1, utc)
        )

    def test_changed_due_time_gives_new_key(self):
        later = self.now + timedelta(hours=1)
        self.assertNotEqual(
            reminder_key("exam", 1, self.now), reminder_key("exam", 1, later)
        )
