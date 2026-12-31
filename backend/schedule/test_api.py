from rest_framework.test import APITestCase

from accounts.models import User

from .models import ClassSession, Course, Room, Section


class ScheduleApiTests(APITestCase):
    def setUp(self):
        self.a = Section.objects.create(name="A", department="SE", year=3)
        self.b = Section.objects.create(name="B", department="SE", year=3)
        self.course = Course.objects.create(code="C1", title="Course one")
        self.room = Room.objects.create(name="R1", capacity=40)
        make = User.objects.create_user
        self.coordinator = make("coord", password="x", role="coordinator")
        self.instructor = make("teach", password="x", role="instructor")
        self.student = make("stud", password="x", role="student", section=self.b)

    def payload(self, **changes):
        data = {
            "course": self.course.pk, "section": self.a.pk,
            "instructor": self.instructor.pk, "room": self.room.pk,
            "day": "MON", "start_time": "08:30", "end_time": "10:30",
        }
        return {**data, **changes}

    def test_add_edit_clash_and_delete(self):
        self.client.force_authenticate(self.coordinator)
        first = self.client.post("/api/classes/", self.payload())
        self.assertEqual(first.status_code, 201)
        again = self.client.post("/api/classes/", self.payload())
        self.assertEqual(again.status_code, 400)
        self.assertIn("clash", again.data)
        url = f"/api/classes/{first.data['id']}/"
        self.assertEqual(self.client.patch(url, {"end_time": "11:00"}).status_code, 200)
        self.assertEqual(self.client.patch(url, {"end_time": "08:00"}).status_code, 400)
        self.assertEqual(self.client.delete(url).status_code, 204)

    def test_exam_clash(self):
        self.client.force_authenticate(self.coordinator)
        exam = self.payload(date="2027-01-05")
        self.assertEqual(self.client.post("/api/exams/", exam).status_code, 201)
        self.assertIn("clash", self.client.post("/api/exams/", exam).data)

    def test_student_reads_own_section_only_and_cannot_write(self):
        ClassSession.objects.create(
            course=self.course, section=self.a, instructor=self.instructor,
            room=self.room, day="MON", start_time="08:30", end_time="10:30",
        )
        self.client.force_authenticate(self.student)
        self.assertEqual(self.client.get("/api/classes/").data, [])
        self.assertEqual(self.client.post("/api/classes/", self.payload()).status_code, 403)

    def test_login_required(self):
        self.assertEqual(self.client.get("/api/classes/").status_code, 401)
