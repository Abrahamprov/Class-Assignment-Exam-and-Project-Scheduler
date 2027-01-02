from django.contrib.auth import authenticate
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
from rest_framework import status
from rest_framework.authtoken.models import Token
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle
from rest_framework.views import APIView

from .serializers import LoginSerializer, UserSerializer


class LoginThrottle(AnonRateThrottle):
    rate = "30/min"


class LoginView(APIView):
    authentication_classes = []
    permission_classes = [AllowAny]
    throttle_classes = [LoginThrottle]

    def post(self, request):
        form = LoginSerializer(data=request.data)
        form.is_valid(raise_exception=True)
        user = authenticate(request, **form.validated_data)
        if user is None:
            return Response(
                {"detail": "Wrong username or password."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        token, _ = Token.objects.get_or_create(user=user)
        return Response({"token": token.key, "user": UserSerializer(user).data})


class LogoutView(APIView):
    def post(self, request):
        Token.objects.filter(user=request.user).delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class MeView(APIView):
    def get(self, request):
        return Response(UserSerializer(request.user).data)


class PasswordView(APIView):
    def post(self, request):
        u = request.user
        old = str(request.data.get("old", ""))
        new = str(request.data.get("new", ""))
        if not u.check_password(old):
            return Response({"detail": "Current password is wrong."}, status=400)
        try:
            validate_password(new, u)
        except ValidationError as e:
            return Response({"detail": e.messages}, status=400)
        if new == old:
            return Response({"detail": "Choose a different password."}, status=400)
        u.set_password(new)
        u.must_change_password = False
        u.save()
        # a new token logs out other devices
        Token.objects.filter(user=u).delete()
        t = Token.objects.create(user=u)
        return Response({"token": t.key})
