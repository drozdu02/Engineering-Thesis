from django.urls import path, include
from .views import CreateUserView, ActivateUserView, UpdateUserView, DeleteUserView, ChangePasswordView, GoogleLoginView, CookieTokenObtainPairView, CookieTokenRefreshView, LogoutView, ChangeEmailView, ChangeUsernameView, SetNewPasswordView, PasswordResetRequestView, FacebookLoginView
app_name = 'user'

urlpatterns = [
    path('register/', CreateUserView.as_view(), name='register'),
    path('activate/<uidb64>/<token>/', ActivateUserView.as_view(), name='activate'),
    path('login/', CookieTokenObtainPairView.as_view(), name='login'),
    path('logout/', LogoutView.as_view(), name='logout'),
    path('update/', UpdateUserView.as_view(), name='update-user'),
    path('delete/', DeleteUserView.as_view(), name='delete-user'),
    path('change-email/', ChangeEmailView.as_view(), name='change-email'),
    path('change-username/', ChangeUsernameView.as_view(), name='change-username'),
    path('reset-password/', PasswordResetRequestView.as_view(), name='reset-password-request'),
    path('reset-password-confirm/', SetNewPasswordView.as_view(), name='reset-password-confirm'),
    path('change-password/', ChangePasswordView.as_view(), name='change-password'),
    path('token/refresh/', CookieTokenRefreshView.as_view(), name='token_refresh'),
    path('api-auth/', include('rest_framework.urls')),

    path('auth/google/', GoogleLoginView.as_view(), name='google-login'),
    path('auth/facebook/', FacebookLoginView.as_view(), name='facebook-login'),

]