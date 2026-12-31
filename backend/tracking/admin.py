from django.contrib import admin

from .models import Assignment, AssignmentStatus


@admin.register(Assignment)
class AssignmentAdmin(admin.ModelAdmin):
    list_display = ("title", "course", "section", "created_by", "deadline")


admin.site.register(AssignmentStatus)
