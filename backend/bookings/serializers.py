from django.contrib.auth.models import User
from rest_framework import serializers
from .models import Booking, Resource


class UserSerializer(serializers.ModelSerializer):
    is_admin = serializers.BooleanField(source="is_staff", read_only=True)

    class Meta:
        model = User
        fields = ["id", "username", "first_name", "is_admin"]
        read_only_fields = ["id", "username"]


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)

    class Meta:
        model = User
        fields = ["username", "password", "first_name"]

    def create(self, validated_data):
        return User.objects.create_user(**validated_data)

class ResourceSerializer(serializers.ModelSerializer):
    type_display = serializers.CharField(source="get_type_display", read_only=True)

    class Meta:
        model = Resource
        fields = ["id", "name", "type", "type_display", "capacity", "is_available"]

class BookingSerializer(serializers.ModelSerializer):
    resource_name = serializers.CharField(source="resource.name", read_only=True)
    username = serializers.CharField(source="user.username", read_only=True)
    start_time = serializers.TimeField(format="%H:%M")
    end_time = serializers.TimeField(format="%H:%M")

    class Meta:
        model = Booking
        fields = [
            "id", "resource", "resource_name", "username",
            "date", "start_time", "end_time", "status", "comment",
        ]
        read_only_fields = ["status"]

    def validate(self, attrs):
        start = attrs.get("start_time", getattr(self.instance, "start_time", None))
        end = attrs.get("end_time", getattr(self.instance, "end_time", None))
        if start and end and start >= end:
            raise serializers.ValidationError(
                {"end_time": ["Время окончания должно быть позже времени начала"]}
            )
        return attrs
