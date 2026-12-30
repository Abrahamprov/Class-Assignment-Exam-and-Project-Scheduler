from datetime import time

from django.contrib.auth import get_user_model
from django.test import TestCase

from schedule.clashes import find_class_clashes
from schedule.models import ClassSession, Course, Room, Section


class ClassClashTests(TestCase):
    def setUp(self):
        User = get_user_model()
        self.course = Course.objects.create(code="CS101", title="Programming")
        self.room, self.room2 = [
            Room.objects.create(name=n, capacity=40) for n in ("R1", "R2")
        ]
        self.section, self.section2 = [
            Section.objects.create(name=n, department="CS", year=2)
            for n in ("A", "B")
        ]
        self.teacher, self.teacher2 = [
            User.objects.create_user(username=n, password="x", role="instructor")
            for n in ("t1", "t2")
        ]
        self.existing = ClassSession.objects.create(
            course=self.course, section=self.section, instructor=self.teacher,
            room=self.room, day="MON", start_time=time(9, 0), end_time=time(11, 0),
        )

    def check(self, **changes):
        """By default: a new class that shares nothing but the time."""
        data = {
            "room": self.room2, "instructor": self.teacher2,
            "section": self.section2, "day": "MON",
            "start_time": time(10, 0), "end_time": time(12, 0),
        }
        data.update(changes)
        return find_class_clashes(**data)

    def test_nothing_shared_is_allowed(self):
        self.assertEqual(self.check(), [])

    def test_same_room_clashes(self):
        self.assertIn("Room R1", self.check(room=self.room)[0])

    def test_same_instructor_clashes(self):
        self.assertIn("t1", self.check(instructor=self.teacher)[0])

    def test_same_section_clashes(self):
        self.assertIn("Section A", self.check(section=self.section)[0])

    def test_other_day_is_allowed(self):
        self.assertEqual(self.check(room=self.room, day="TUE"), [])

    def test_back_to_back_is_allowed(self):
        self.assertEqual(self.check(room=self.room, start_time=time(11, 0)), [])

    def test_update_ignores_itself(self):
        self.assertEqual(
            self.check(room=self.room, exclude_id=self.existing.pk), []
        )

    def test_bad_times_are_refused(self):
        with self.assertRaises(ValueError):
            self.check(end_time=time(10, 0))
        
