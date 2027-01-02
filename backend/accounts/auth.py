from rest_framework.authentication import TokenAuthentication
from rest_framework.exceptions import PermissionDenied

# the only pages allowed before the first password is changed
OPEN = ["/api/auth/me/", "/api/auth/password/", "/api/auth/logout/"]


class PasswordCheck(TokenAuthentication):
    def authenticate(self, request):
        res = super().authenticate(request)
        if res and res[0].must_change_password and request.path not in OPEN:
            raise PermissionDenied("Change your password first.")
        return res
