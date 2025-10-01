from django.contrib.auth import get_user_model
from rest_framework import serializers
from django.contrib.auth.tokens import default_token_generator
from django.utils.http import urlsafe_base64_encode
from django.utils.encoding import force_bytes

class UserSerializer(serializers.ModelSerializer):
    """Serializer for creating and updating users."""

    class Meta:
        model = get_user_model()
        fields = ["id", "username", "email", "password"]
        extra_kwargs = {"password": {"write_only": True, "min_length": 5}}

    def create(self, validated_data):
        password = validated_data.pop('password')
        user = get_user_model().objects.create_user(**validated_data)
        user.set_password(password)
        user.is_active = True
        user.save()
        # self.send_activation_email(user)
        return user

    def update(self, instance, validated_data):
        password = validated_data.pop("password", None)
        user = super().update(instance, validated_data)
        if password:
            user.set_password(password)
            user.save()
        return user


    def send_activation_email(self, user):
        token = default_token_generator.make_token(user)
        uid = urlsafe_base64_encode(force_bytes(user.pk))
        activation_link = f"http://localhost:8000/api/user/activate/{uid}/{token}/"
        user.email_user(
            subject="Activate your account.",
            message=f"Click the link below to activate your account : {activation_link}"
        )


class ChangePasswordSerializer(serializers.Serializer):
    """Serializer for changing password."""
    old_password = serializers.CharField(write_only=True, required=True)
    new_password = serializers.CharField(write_only=True, required=True, min_length=5)

    def validate_old_password(self, value):
        user = self.context['request'].user
        if not user.check_password(value):
            raise serializers.ValidationError("Old password is not correct")
        return value

    def save(self, **kwargs):
        user = self.context['request'].user
        user.set_password(self.validated_data["new_password"])
        user.save()
        return user


class ChangeEmailSerializer(serializers.Serializer):
    """Serializer for changing an email address."""
    old_email = serializers.EmailField(write_only=True, required=True)
    new_email = serializers.EmailField(write_only=True, required=True)

    def validate_old_email(self, value):
        user = self.context['request'].user
        if user.email != value:
            raise serializers.ValidationError("Error during old email verification")
        return value
    def validate_new_email(self, value):
        User = get_user_model()
        if User.objects.filter(email=value).exists():
            raise serializers.ValidationError("This email address is already registered")
        return value
    def save(self, **kwargs):
        user = self.context['request'].user
        user.email = self.validated_data["new_email"]
        user.save()
        return user

class ChangeUsernameSerializer(serializers.Serializer):
    """Serializer for changing an username."""
    old_username = serializers.CharField(write_only=True, required=True)
    new_username = serializers.CharField(write_only=True, required=True, min_length=5, max_length=150)
    def validate_old_username(self, value):
        user = self.context['request'].user
        if user.username != value:
            raise serializers.ValidationError("Error during old username verification")
        return value
    def validate_new_username(self, value):
        User = get_user_model()
        if User.objects.filter(username=value).exists():
            raise serializers.ValidationError("This username is already registered")
        return value
    def save(self, **kwargs):
        user = self.context['request'].user
        user.username = self.validated_data["new_username"]
        user.save()
        return user

class PasswordResetSerializer(serializers.Serializer):
    """Serializer for reset password."""
    email = serializers.EmailField()

class SetNewPasswordSerializer(serializers.Serializer):
    password = serializers.CharField(write_only=True)
    uid = serializers.IntegerField()
    token = serializers.CharField()

