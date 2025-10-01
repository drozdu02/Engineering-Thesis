from django.contrib.auth.tokens import default_token_generator
from django.utils.http import urlsafe_base64_decode
from django.contrib.auth import get_user_model
from django.core.mail import send_mail

from rest_framework import generics
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework_simplejwt.views import TokenRefreshView
from rest_framework_simplejwt.exceptions import InvalidToken
from rest_framework_simplejwt.serializers import TokenRefreshSerializer
from .serializers import UserSerializer, ChangePasswordSerializer, ChangeEmailSerializer, ChangeUsernameSerializer, \
    PasswordResetSerializer, SetNewPasswordSerializer

from google.oauth2 import id_token
from google.auth.transport import requests as grequests

from decouple import config
import requests
import logging


logger = logging.getLogger(__name__)

GOOGLE_CLIENT_ID = config("AUTH_GOOGLE_CLIENT_ID")
class CreateUserView(generics.CreateAPIView):
    """API view to register a new user."""
    serializer_class = UserSerializer
    permission_classes = [AllowAny]

class UpdateUserView(generics.UpdateAPIView):
    """View for updating users."""
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated]
    def get_object(self):
        return self.request.user

class DeleteUserView(generics.DestroyAPIView):
    """View for deleting users."""
    serializer_class = UserSerializer
    queryset = get_user_model().objects.all()
    permission_classes = [IsAuthenticated]

    def get_object(self):
        return self.request.user

    def destroy(self, request, *args, **kwargs):
        user = self.get_object()
        self.perform_destroy(user)
        return Response({"success" : "User account deleted succesfully"}, status=status.HTTP_200_OK)



class ActivateUserView(APIView):
    """Activate user account via email link."""

    def get(self, request, uidb64, token):
        try:
            uid = urlsafe_base64_decode(uidb64).decode()
            user = get_user_model().objects.get(pk=uid)
        except (TypeError, ValueError, OverflowError, get_user_model().DoesNotExist):
            return Response({"error": "Invalid activation link."}, status=status.HTTP_400_BAD_REQUEST)

        if user.is_active:
            return Response({"info": "Account is already activated."}, status=status.HTTP_200_OK)

        if default_token_generator.check_token(user, token):
            user.is_active = True
            user.save()
            return Response({"success": "Account activated successfully."}, status=status.HTTP_200_OK)
        else:
            return Response({"error": "Invalid or expired token."}, status=status.HTTP_400_BAD_REQUEST)

class ChangePasswordView(generics.UpdateAPIView):
    """Update user."""
    serializer_class = ChangePasswordSerializer
    model = get_user_model()
    permission_classes = [IsAuthenticated]

    def get_object(self):
        return self.request.user

    # def update(self, request, *args, **kwargs):
    #     self.object = self.get_object()
    #     serializer = self.get_serializer(data=request.data)
    #     serializer.is_valid(raise_exception = True)
    #     if serializer.is_valid():
    #         if not self.object.check_password(serializer.validated_data['old_password']):
    #             return Response({"old password" : ["Wrong password."]}, status=status.HTTP_400_BAD_REQUEST)
    #         self.object.set_password(serializer.validated_data['new_password'])
    #         self.object.save()
    #         return Response({"success" : "Password updated succesfully."}, status=status.HTTP_200_OK)
    #     return Response(serializer.errors,status=status.HTTP_400_BAD_REQUEST)
    def get_serializer_context(self):
        return {'request': self.request}

class ChangeEmailView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request, *args, **kwargs):
        serializer = ChangeEmailSerializer(data=request.data, context={'request': self.request})
        if serializer.is_valid():
            serializer.save()
            return Response({
                "detail" : "Email has been updated."
            }, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class ChangeUsernameView(APIView):
    permission_classes = [IsAuthenticated]
    def patch(self, request, *args, **kwargs):
        serializer = ChangeUsernameSerializer(data=request.data, context={'request': self.request})
        if serializer.is_valid():
            serializer.save()
            return Response({
                "detail" : "Username has been updated."
            }, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class GoogleLoginView(APIView):
    """Google OAuth2 login view."""
    permission_classes = [AllowAny]
    def post(self, request):
        token = request.data.get('id_token')
        if not token:
            return Response({"error": "Missing id token."}, status=status.HTTP_400_BAD_REQUEST)

        try:
            id_info = id_token.verify_oauth2_token(
                token,
                grequests.Request(),
                GOOGLE_CLIENT_ID,
            )
            if id_info['iss'] not in ['accounts.google.com', 'https://accounts.google.com']:
                return Response({"error": "Wrong issuer."}, status=status.HTTP_400_BAD_REQUEST)
        except Exception:
            return Response({"error" : "Invalid token."}, status=status.HTTP_400_BAD_REQUEST)

        email = id_info.get('email')
        first_name = id_info.get('given_name', '')
        last_name = id_info.get('family_name', '')
        google_id = id_info.get('sub')
        if not email:
            return Response({"error": "Missing token in email."}, status=status.HTTP_400_BAD_REQUEST)

        user, created = get_user_model().objects.get_or_create(email=email, defaults=
                                                               {
                                                                   "username" : email,
                                                                "first_name" : first_name,
                                                                "last_name" : last_name,
                                                                "is_active": True
                                                                })
        if created:
            user.set_unusable_password()
            user.save()

        refresh = RefreshToken.for_user(user)

        response_data = {
            "message" : "Login successful.",
            "access" : str(refresh.access_token),
            "user" : {
                "id" : user.id,
                "email" : user.email,
                "username" : user.username,
                "first_name" : user.first_name,
                "last_name" : user.last_name,
            }
        }

        response = Response(
            response_data,
            status=status.HTTP_200_OK
        )

        response.set_cookie(
            key="refresh_token",
            value=str(refresh),
            httponly=True,
            secure=False,
            samesite="Lax",
            max_age=86400
        )
        return response


class FacebookLoginView(APIView):
    """Facebook OAuth2 login view."""
    permission_classes = [AllowAny]
    def post(self, request):
        access_token = request.data.get('access_token')
        if not access_token:
            return Response({"error": "Missing access token."}, status=status.HTTP_400_BAD_REQUEST)

        try:
            facebook_response = requests.get(
                'https://graph.facebook.com/me',
                params={'access_token': access_token, 'fields': 'id,email,first_name,last_name'}
            )
            if facebook_response.status_code != 200:
                return Response({"error": "Invalid access token."}, status=status.HTTP_400_BAD_REQUEST)
            facebook_data = facebook_response.json()

            if 'error' in facebook_data:
                return Response({"error": "Invalid access token."}, status=status.HTTP_400_BAD_REQUEST)
        except requests.RequestException:
            return Response({"error": "Error connecting to Facebook."}, status=status.HTTP_400_BAD_REQUEST)

        email = facebook_data.get('email')
        first_name = facebook_data.get('first_name', '')
        last_name = facebook_data.get('last_name', '')
        facebook_id = facebook_data.get('id')

        if not email:
            return Response({"error": "Missing email in Facebook data."}, status=status.HTTP_400_BAD_REQUEST)
        User = get_user_model()
        user, created = User.objects.get_or_create(email=email,
                                                   defaults={
                                                       'username': email,
                                                        'first_name': first_name,
                                                        'last_name': last_name,
                                                        'is_active': True
                                                   })

        if created:
            user.set_unusable_password()
            user.save()

        refresh = RefreshToken.for_user(user)
        response_data = {
            "message": "Login successful.",
            "access": str(refresh.access_token),
            "user": {
                "id": user.id,
                "email": user.email,
                "username": user.username,
                "first_name": user.first_name,
                "last_name": user.last_name,
            }
        }

        response = Response(
            response_data,
            status=status.HTTP_200_OK
        )

        response.set_cookie(
            key="refresh_token",
            value=str(refresh),
            httponly=True,
            secure=False,
            samesite="Lax",
            max_age=86400
        )
        return response

class CookieTokenObtainPairView(TokenObtainPairView):
    """Login view with HttpOnly cookie for refresh token."""
    def post(self, request, *args, **kwargs):
        response = super().post(request, *args, **kwargs)
        if response.status_code == status.HTTP_200_OK:
            refresh_token = response.data.pop('refresh', None)
            if refresh_token:
                response.set_cookie(
                    key='refresh_token',
                    value=refresh_token,
                    secure=False,
                    httponly=True,
                    samesite='Lax',
                    max_age=86400 )
                return response

class CookieTokenRefreshView(TokenRefreshView):
    def post(self, request, *args, **kwargs):
        refresh_token = request.COOKIES.get('refresh_token')
        if not refresh_token:
            return Response({"error": "Missing refresh token."}, status=status.HTTP_400_BAD_REQUEST)

        serializer = TokenRefreshSerializer(data={"refresh": refresh_token})
        try:
            serializer.is_valid(raise_exception=True)
        except InvalidToken:
            return Response({"error": "Invalid refresh token."}, status=status.HTTP_400_BAD_REQUEST)

        return Response({"access": serializer.validated_data["access"]}, status=status.HTTP_200_OK)

class LogoutView(APIView):
    """Logout view."""
    permission_classes = [IsAuthenticated]

    def post(self, request):
        response = Response({"success" : "Logged out."}, status=status.HTTP_200_OK)
        response.delete_cookie("refresh_token")
        return response

class PasswordResetRequestView(APIView):
    def post(self, request, *args, **kwargs):
        serializer = PasswordResetSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        email = serializer.validated_data["email"]
        try:
            user = get_user_model().objects.get(email=email)
        except get_user_model().DoesNotExist:
            return Response({
                "detail" : "User does not exist with provided email address."
            }, status=status.HTTP_400_BAD_REQUEST)
        token = default_token_generator.make_token(user)
        uid = user.pk
        reset_url = f"http://127.0.0.1:8000/reset/{uid}/{token}/"
        send_mail(
            subject="Password reset",
            message=f"Click the link to reset your password : {reset_url}.",
            from_email="example@localhost.com",
            recipient_list=[email],
            fail_silently=False,
        )
        return Response({
            "detail" : "Email sent successfully."
        }, status=status.HTTP_200_OK)

class SetNewPasswordView(APIView):
    def post(self, request, *args, **kwargs):
        serializer = SetNewPasswordSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        uid = serializer.validated_data["uid"]
        token = serializer.validated_data["token"]
        password = serializer.validated_data["password"]

        try:
            user = get_user_model().objects.get(pk=uid)
        except get_user_model().DoesNotExist:
            return Response({"detail" : "User does not exist."}, status=status.HTTP_400_BAD_REQUEST)

        if not default_token_generator.check_token(user, token):
            return Response({"detail" : "Token is invalid."}, status=status.HTTP_400_BAD_REQUEST)
        user.set_password(password)
        user.save()
        return Response({"detail" : "Password reseted successfully."})


