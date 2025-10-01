from rest_framework.permissions import IsAdminUser
from rest_framework.views import APIView
from rest_framework import status


from django.http import JsonResponse
from django.utils import timezone
from django.core import cache


from datetime import timedelta
import logging

from .models import BannedIP, SecurityLog

logger = logging.getLogger(__name__)

class BanManagementView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        banned_ips = BannedIP.objects.all()[:100]

        bans_data = [{
            'id': ban.id,
            'ip_address': ban.ip_address,
            'ban_type': ban.ban_type,
            'reason': ban.reason,
            'ban_count': ban.ban_count,
            'banned_at': ban.banned_at.isoformat(),
            'expires_at': ban.expires_at.isoformat() if ban.expires_at else None,
            'is_active': ban.is_active(),
        } for ban in banned_ips]

        return JsonResponse({
            "banned_ips" : bans_data,
            "count" : len(bans_data),
            "total" : BannedIP.objects.count()
        })

    def post(self, request):
        ip_address = request.data.get('ip_address')
        ban_type = request.data.get('ban_type', 'temporary')
        reason = request.data.get('reason', 'Manually banned by admin')
        duration_hours = request.data.get('duration_hours', 24)

        if not ip_address:
            return JsonResponse({
                'error' : 'IP address is required',
            }, status=status.HTTP_400_BAD_REQUEST)

        expires_at = None
        if ban_type == 'temporary':
            expires_at = timezone.now() + timedelta(hours=duration_hours)

        banned_ip, created = BannedIP.objects.get_or_create(
            ip_address=ip_address,
            defaults={
                'ban_type': ban_type,
                'reason': reason,
                'expires_at': expires_at,
                'banned_by': request.user,
            }
        )
        if not created:
            banned_ip.ban_count += 1
            banned_ip.ban_type = ban_type
            banned_ip.reason = reason
            banned_ip.expires_at = expires_at
            banned_ip.save()

        if ban_type == 'permanent':
            cache.set(f"perm_ban_{ip_address}", {
                "reason" : reason,
                "banned_at" : timezone.now().isoformat()
            }, timeout=duration_hours * 3600)

        SecurityLog.objects.create(
            event_type='ban_applied',
            ip_address=ip_address,
            user=request.user,
            description=f"Manul ban applied : {reason}"
        )

        logger.warning(f"IP {ip_address} manually banned by {request.user.username}: {reason}")

        return JsonResponse({
            'message': 'IP banned successfully',
            'ban': {
                'ip_address': banned_ip.ip_address,
                'ban_type': banned_ip.ban_type,
                'ban_count': banned_ip.ban_count,
                'expires_at': banned_ip.expires_at.isoformat() if banned_ip.expires_at else None,
            }
        }, status=status.HTTP_201_CREATED)



