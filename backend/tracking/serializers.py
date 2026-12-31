from rest_framework import serializers

from schedule.models import ClassSession

from .models import Assignment, Project, Task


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


class TaskSerializer(serializers.ModelSerializer):
    owner_name = serializers.CharField(source="owner.get_full_name", read_only=True)

    class Meta:
        model = Task
        fields = ["id", "project", "owner", "owner_name", "title", "status"]

    def validate(self, data):
        project = data.get("project", getattr(self.instance, "project", None))
        owner = data.get("owner", getattr(self.instance, "owner", None))
        user = self.context["request"].user
        if self.instance and project != self.instance.project:
            raise serializers.ValidationError({"project": ["A task cannot be moved."]})
        allowed = project.created_by == user or project.members.filter(pk=user.pk).exists()
        if not allowed:
            raise serializers.ValidationError({"project": ["This is not your project."]})
        if not project.members.filter(pk=owner.pk).exists():
            raise serializers.ValidationError({"owner": ["The owner must be a project member."]})
        return data


class ProjectSerializer(serializers.ModelSerializer):
    course_title = serializers.CharField(source="course.title", read_only=True)
    tasks = TaskSerializer(many=True, read_only=True)
    member_list = serializers.SerializerMethodField()

    class Meta:
        model = Project
        fields = ["id", "course", "course_title", "title", "deadline",
                  "members", "member_list", "tasks"]

    def get_member_list(self, project):
        return [{"id": m.pk, "full_name": m.get_full_name() or m.username}
                for m in project.members.all()]

    def validate(self, data):
        course = data.get("course", getattr(self.instance, "course", None))
        taught = ClassSession.objects.filter(
            instructor=self.context["request"].user, course=course
        )
        if not taught.exists():
            raise serializers.ValidationError({"course": ["You do not teach this course."]})
        sections = set(taught.values_list("section", flat=True))
        for m in data.get("members", []):
            if m.role != "student" or m.section_id not in sections:
                raise serializers.ValidationError(
                    {"members": ["Members must be students you teach in this course."]}
                )
        return data
