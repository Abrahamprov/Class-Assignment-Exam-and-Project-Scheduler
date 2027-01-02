from django.contrib import admin

from accounts.admin import AdminRolePermissionsMixin

from .models import ClassSession, Course, Exam, Room, Section


@admin.register(Section)
class SectionAdmin(AdminRolePermissionsMixin, admin.ModelAdmin):
    list_display = ("name", "department", "year")
    list_filter = ("department", "year")
    search_fields = ("name", "department")


@admin.register(Course)
class CourseAdmin(AdminRolePermissionsMixin, admin.ModelAdmin):
    list_display = ("code", "title")
    search_fields = ("code", "title")


@admin.register(Room)
class RoomAdmin(AdminRolePermissionsMixin, admin.ModelAdmin):
    list_display = ("name", "capacity")
    search_fields = ("name",)


class ScheduleReadOnlyAdmin(AdminRolePermissionsMixin, admin.ModelAdmin):
    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return self._has_admin_access(request)

    def has_delete_permission(self, request, obj=None):
        return False


@admin.register(ClassSession)
class ClassSessionAdmin(ScheduleReadOnlyAdmin):
    list_display = ("course", "section", "instructor", "room", "day", "start_time", "end_time")
    list_filter = ("day", "section", "course")
    search_fields = ("course__code", "course__title", "section__name", "instructor__username")
    list_select_related = ("course", "section", "instructor", "room")
    readonly_fields = (
        "course", "section", "instructor", "room", "day", "start_time", "end_time",
    )


@admin.register(Exam)
class ExamAdmin(ScheduleReadOnlyAdmin):
    list_display = ("course", "section", "room", "date", "start_time", "end_time")
    list_filter = ("date", "section", "course")
    search_fields = ("course__code", "course__title", "section__name")
    list_select_related = ("course", "section", "room")
    readonly_fields = ("course", "section", "room", "date", "start_time", "end_time")