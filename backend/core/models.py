from django.db import models
from django.contrib.auth.models import BaseUserManager
from django.utils import timezone

from user.models import User


class UserManager(BaseUserManager):
    """Manager for custom User model using username as login field."""

    def create_user(self, username, password=None, **extra_fields):
        """Create and save a regular user."""
        if not username:
            raise ValueError("User must have a username.")
        user = self.model(username=username, **extra_fields)
        if password:
            user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, username, password=None, **extra_fields):
        """Create and return a superuser."""
        extra_fields.setdefault("is_staff", True)
        extra_fields.setdefault("is_superuser", True)

        if extra_fields.get("is_staff") is not True:
            raise ValueError("Superuser must have is_staff=True.")
        if extra_fields.get("is_superuser") is not True:
            raise ValueError("Superuser must have is_superuser=True.")

        return self.create_user(username, password, **extra_fields)


class BannedIP(models.Model):

    BAN_TYPE_CHOISES = [
        ('temporary', 'Temporary'),
        ('permanent', 'Permanent')
    ]

    ip_address = models.GenericIPAddressField(unique=True, db_index=True)
    ban_type = models.CharField(
        max_length=20,
        choices=BAN_TYPE_CHOISES,
        default='temporary',
        help_text="Ban type (temporary or permanent)"
    )
    reason = models.TextField()
    ban_count = models.IntegerField(default=1, help_text="How many times this IP was banned")


    banned_at = models.DateTimeField(auto_now_add=True)
    expires_at = models.DateTimeField(null=True, blank=True)

    banned_by = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        help_text="Admin who manually banned this IP"
    )

    user_agent = models.TextField(blank=True)
    last_request_path = models.CharField(max_length=255, blank=True)

    class Meta:
        ordering = ['-banned_at']
        verbose_name = "Banned IP"
        verbose_name_plural = "Banned IPs"

    def __str__(self):
        return f"{self.ip_address} ({self.ban_type})"

    def is_active(self) -> bool:
        if self.ban_type == 'permanent':
            return True

        if self.expires_at:
            return timezone.now() < self.expires_at

        return False

class SecurityLog(models.Model):

    EVENT_TYPES = [
        ('rate_limit', 'Rate Limit Exceeded'),
        ('invalid_api_key', 'Invalid API Key'),
        ('suspicious_pattern', 'Suspicious Pattern'),
        ('ddos_attempt', 'DDoS Attempt'),
        ('ban_applied', 'Ban Applied'),
        ('ban_lifted', 'Ban Lifted'),
    ]

    event_type = models.CharField(max_length=50, choices=EVENT_TYPES)
    ip_address = models.GenericIPAddressField(db_index=True)
    user = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)

    description = models.TextField()
    request_path = models.CharField(max_length=255, blank=True)
    user_agent = models.TextField(blank=True)

    created_at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['ip_address', '-created_at']),
            models.Index(fields=['event_type', '-created_at']),
        ]


    def __str__(self):
        return f"{self.event_type} - {self.ip_address} at {self.created_at}"
