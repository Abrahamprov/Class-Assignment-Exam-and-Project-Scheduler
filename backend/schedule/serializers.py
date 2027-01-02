from rest_framework import serializers

from accounts.models import User

from .clashes import END_NOT_AFTER_START, find_class_clashes, find_exam_clashes
from .models import ClassSession, Course, Exam, Room, Section


class CourseSerializer(serializers.ModelSerializer):
    class Meta:
        model = Course
        fields = ["id", "code", "title"]


class SectionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Section
        fields = ["id", "name", "department", "year"]


class RoomSerializer(serializers.ModelSerializer):
    class Meta:
        model = Room
        fields = ["id", "name", "capacity"]


class TimedSerializer(serializers.ModelSerializer):
    """Shared checks: the end is after the start, and nothing clashes."""

    course_title = serializers.CharField(source="course.title", read_only=True)
    section_name = serializers.CharField(source="section.name", read_only=True)
    room_name = serializers.CharField(source="room.name", read_only=True)
    clash_function = None
    clash_fields = ()

    def validate(self, data):
        # On a partial update, take missing values from the saved entry.
        values = {
            name: data.get(name, getattr(self.instance, name, None))
            for name in (*self.clash_fields, "start_time", "end_time")
        }
        if values["end_time"] <= values["start_time"]:
            raise serializers.ValidationError({"end_time": [END_NOT_AFTER_START]})
        # check classes against exams only when the room or time changes
        old = self.instance
        moved = old is None or any(
            values[n] != getattr(old, n)
            for n in ("room", "day", "date", "start_time", "end_time")
            if n in values
        )
        messages = self.clash_function(
            **values, exclude_id=old.pk if old else None, cross=moved
        )
        if messages:
            raise serializers.ValidationError({"clash": messages})
        return data


class ClassSessionSerializer(TimedSerializer):
    instructor = serializers.PrimaryKeyRelatedField(
        queryset=User.objects.filter(role="instructor")
    )
    instructor_name = serializers.SerializerMethodField()
    clash_function = staticmethod(find_class_clashes)
    clash_fields = ("room", "instructor", "section", "day")

    class Meta:
        model = ClassSession
        fields = [
            "id", "course", "course_title", "section", "section_name",
            "instructor", "instructor_name", "room", "room_name",
            "day", "start_time", "end_time",
        ]

    def get_instructor_name(self, obj):
        return obj.instructor.get_full_name() or obj.instructor.username


class ExamSerializer(TimedSerializer):
    clash_function = staticmethod(find_exam_clashes)
    clash_fields = ("room", "section", "date")

    class Meta:
        model = Exam
        fields = [
            "id", "course", "course_title", "section", "section_name",
            "room", "room_name", "date", "start_time", "end_time",
        ]
