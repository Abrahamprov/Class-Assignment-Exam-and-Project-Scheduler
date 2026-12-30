from django.db.models import ProtectedError
from django.test import TestCase

from .models import Course, Exam, Room, Section


class ScheduleModelTests(TestCase):
    def test_room_used_by_exam_cannot_be_deleted(self):
        section = Section.objects.create(name="A", department="Computer Science", year=3)
        course = Course.objects.create(code="CS101", title="Programming")
        room = Room.objects.create(name="R1", capacity=40)
        Exam.objects.create(
            course=course, section=section, room=room,
            date="2027-01-10", start_time="09:00", end_time="11:00",
        )
        with self.assertRaises(ProtectedError):
            room.delete()