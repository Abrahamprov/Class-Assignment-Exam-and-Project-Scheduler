from django.contrib import admin

from .models import ClassSession, Course, Exam, Room, Section


@admin.register(Section)
class SectionAdmin(admin.ModelAdmin):
    list_display = ("name", "department", "year")
    list_filter = ("department", "year")
    search_fields = ("name", "department")


@admin.register(Course)
class CourseAdmin(admin.ModelAdmin):
    list_display = ("code", "title")
    search_fields = ("code", "title")


@admin.register(Room)
class RoomAdmin(admin.ModelAdmin):
    list_display = ("name", "capacity")
    search_fields = ("name",)


@admin.register(ClassSession)
class ClassSessionAdmin(admin.ModelAdmin):
    list_display = ("course", "section", "instructor", "room", "day", "start_time", "end_time")
    list_filter = ("day", "section", "room")
    list_select_related = ("course", "section", "instructor", "room")


@admin.register(Exam)
class ExamAdmin(admin.ModelAdmin):
    list_display = ("course", "section", "room", "date", "start_time", "end_time")
    list_filter = ("section", "room")
    list_select_related = ("course", "section", "room")
    date_hierarchy = "date"