from django.contrib import admin

from .models import Assignment, AssignmentStatus, Project, Task


@admin.register(Assignment)
class AssignmentAdmin(admin.ModelAdmin):
    list_display = ("title", "course", "section", "created_by", "deadline")


admin.site.register(AssignmentStatus)
admin.site.register(Project)
admin.site.register(Task)
