from django.contrib import admin
from django.contrib.auth.forms import AdminPasswordChangeForm, UserChangeForm, UserCreationForm
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin

from .models import User


class AdminRolePermissionsMixin:
    def _has_admin_access(self, request):
        return request.user.is_authenticated and (request.user.is_superuser or request.user.role == User.Role.ADMIN)

    def has_module_permission(self, request):
        return self._has_admin_access(request)

    def has_view_permission(self, request, obj=None):
        return self._has_admin_access(request)

    def has_add_permission(self, request):
        return self._has_admin_access(request)

    def has_change_permission(self, request, obj=None):
        return self._has_admin_access(request)

    def has_delete_permission(self, request, obj=None):
        return self._has_admin_access(request)


class SchedulerUserCreationForm(UserCreationForm):
    class Meta(UserCreationForm.Meta):
        model = User
        fields = ("username", "first_name", "last_name", "role", "section")


class SchedulerUserChangeForm(UserChangeForm):
    class Meta(UserChangeForm.Meta):
        model = User
        fields = "__all__"


class ResetForm(AdminPasswordChangeForm):
    # after an admin reset, the user must choose a new password
    def save(self, commit=True):
        if self.user.role != User.Role.ADMIN:
            self.user.must_change_password = True
        return super().save(commit)


@admin.register(User)
class UserAdmin(AdminRolePermissionsMixin, BaseUserAdmin):
    add_form = SchedulerUserCreationForm
    form = SchedulerUserChangeForm
    change_password_form = ResetForm
    list_display = ("username", "full_name", "role", "section", "is_active")
    list_filter = ("role", "section", "is_active")
    search_fields = ("username", "first_name", "last_name", "section__name")
    list_select_related = ("section",)
    fieldsets = BaseUserAdmin.fieldsets + (
        ("Role and section", {"fields": ("role", "section", "must_change_password")}),
    )
    add_fieldsets = (
        (None, {"classes": ("wide",), "fields": ("username", "password1", "password2")}),
        ("Personal information", {"fields": ("first_name", "last_name")}),
        ("Academic role", {"fields": ("role", "section")}),
    )

    def get_queryset(self, request):
        queryset = super().get_queryset(request)
        if request.user.is_superuser:
            return queryset
        return queryset.exclude(is_superuser=True)

    def get_fieldsets(self, request, obj=None):
        if request.user.is_superuser:
            return super().get_fieldsets(request, obj)
        if obj is None:
            return self.add_fieldsets
        return (
            (None, {"fields": ("username", "password")}),
            ("Personal information", {"fields": ("first_name", "last_name", "email")}),
            ("Academic role", {"fields": ("role", "section", "is_active", "must_change_password")}),
        )

    def save_model(self, request, obj, form, change):
        if not obj.is_superuser:
            obj.is_staff = obj.role == User.Role.ADMIN
        # every new student must replace the given password
        if not change and obj.role == User.Role.STUDENT:
            obj.must_change_password = True
        super().save_model(request, obj, form, change)

    def has_delete_permission(self, request, obj=None):
        return request.user.is_superuser

    @admin.display(description="Full name", ordering="first_name")
    def full_name(self, obj):
        return obj.get_full_name() or obj.username