from django.urls import path
from .views import BanManagementView

urlpatterns = [
    path('bans/', BanManagementView.as_view(), name='ban-management')
]
