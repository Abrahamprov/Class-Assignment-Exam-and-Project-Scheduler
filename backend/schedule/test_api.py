from rest_framework.test import APITestCase

from accounts.models import User
from notifications.models import Notification

from .models import ClassSession, Course, Exam, Room, Section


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

    def test_instructor_sees_exams_only_for_taught_course_and_section(self):
        other_course = Course.objects.create(code="C2", title="Course two")
        ClassSession.objects.create(
            course=self.course, section=self.a, instructor=self.instructor,
            room=self.room, day="MON", start_time="08:30", end_time="10:30",
        )
        matching = Exam.objects.create(
            course=self.course, section=self.a, room=self.room,
            date="2027-01-05", start_time="08:30", end_time="10:30",
        )
        Exam.objects.create(
            course=self.course, section=self.b, room=self.room,
            date="2027-01-05", start_time="11:00", end_time="12:00",
        )
        Exam.objects.create(
            course=other_course, section=self.a, room=self.room,
            date="2027-01-05", start_time="13:00", end_time="14:00",
        )

        self.client.force_authenticate(self.instructor)
        response = self.client.get("/api/exams/")

        self.assertEqual([exam["id"] for exam in response.data], [matching.pk])

    def test_admin_does_not_read_schedule_through_api(self):
        ClassSession.objects.create(
            course=self.course, section=self.a, instructor=self.instructor,
            room=self.room, day="MON", start_time="08:30", end_time="10:30",
        )
        admin_user = User.objects.create_user("scheduler-admin", role="admin")
        self.client.force_authenticate(admin_user)

        self.assertEqual(self.client.get("/api/classes/").data, [])
        self.assertEqual(self.client.get("/api/exams/").data, [])

    def test_moving_class_notifies_students_in_both_sections(self):
        student_in_a = User.objects.create_user(
            "student-a", role="student", section=self.a
        )
        session = ClassSession.objects.create(
            course=self.course, section=self.a, instructor=self.instructor,
            room=self.room, day="MON", start_time="08:30", end_time="10:30",
        )
        self.client.force_authenticate(self.coordinator)

        response = self.client.patch(
            f"/api/classes/{session.pk}/", {"section": self.b.pk}
        )

        self.assertEqual(response.status_code, 200)
        self.assertTrue(
            Notification.objects.filter(
                user=student_in_a, message__startswith="Class changed:"
            ).exists()
        )
        self.assertTrue(
            Notification.objects.filter(
                user=self.student, message__startswith="Class changed:"
            ).exists()
        )

    def test_login_required(self):
        self.assertEqual(self.client.get("/api/classes/").status_code, 401)
