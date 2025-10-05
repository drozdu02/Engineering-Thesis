import uuid
from django.utils import timezone
from django.contrib.auth.models import AbstractUser, UserManager
from django.db import models


class User(AbstractUser):
    """Custom user model."""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    objects = UserManager()

    EMAIL_FIELD = 'username'
    REQUIRED_FIELDS = ['email']




