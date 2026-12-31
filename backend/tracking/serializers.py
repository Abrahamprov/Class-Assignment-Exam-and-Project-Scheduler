from rest_framework import serializers

from schedule.models import ClassSession

from .models import Assignment


class AssignmentSerializer(serializers.ModelSerializer):
    course_title = serializers.CharField(source="course.title", read_only=True)
    section_name = serializers.CharField(source="section.name", read_only=True)
    done = serializers.SerializerMethodField()

    class Meta:
        model = Assignment
        fields = [
            "id", "course", "course_title", "section", "section_name",
            "title", "description", "deadline", "done",
        ]

    def get_done(self, assignment):
        user = self.context["request"].user
        return assignment.statuses.filter(student=user, done=True).exists()

    def validate(self, data):
        course = data.get("course", getattr(self.instance, "course", None))
        section = data.get("section", getattr(self.instance, "section", None))
        teaches = ClassSession.objects.filter(
            instructor=self.context["request"].user, course=course, section=section
        )
        if not teaches.exists():
            raise serializers.ValidationError(
                {"course": ["You do not teach this course to this section."]}
            )
        return data


class StatusSerializer(serializers.Serializer):
    done = serializers.BooleanField(required=True)
