from rest_framework import serializers

from .models import User


class UserSerializer(serializers.ModelSerializer):
    full_name = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ["id", "username", "full_name", "role", "section", "must_change_password"]

    def get_full_name(self, user):
        return user.get_full_name() or user.username


class LoginSerializer(serializers.Serializer):
    username = serializers.CharField()
    password = serializers.CharField(trim_whitespace=False)


class UserOptionSerializer(UserSerializer):
    class Meta(UserSerializer.Meta):
        fields = ["id", "full_name"]
