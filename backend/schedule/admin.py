from django.contrib import admin

from .models import Section


@admin.register(Section)
class SectionAdmin(admin.ModelAdmin):
    list_display = ("name", "department", "year")
    list_filter = ("department", "year")
    search_fields = ("name", "department")