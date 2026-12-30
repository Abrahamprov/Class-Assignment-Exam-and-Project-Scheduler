from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin

from .models import User


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display = ("username", "first_name", "last_name", "role", "section", "is_active")
    list_filter = ("role", "section", "is_active")
    list_select_related = ("section",)
    fieldsets = BaseUserAdmin.fieldsets + (
        ("Role and section", {"fields": ("role", "section")}),
    )
    add_fieldsets = BaseUserAdmin.add_fieldsets + (
        ("Role and section", {"fields": ("role", "section")}),
    )