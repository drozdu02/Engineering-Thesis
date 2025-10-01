from django.core.cache import cache
from django.http import JsonResponse
from django.utils.deprecation import MiddlewareMixin
from rest_framework import status

from datetime import datetime, timedelta
from typing import Optional, Tuple
import hashlib
import logging


logger = logging.getLogger(__name__)

BAN_THRESHOLD = 5
BAN_WINDOW = timedelta(minutes=15)
BAN_DURATION = timedelta(minutes=30)
PERMANENT_BAN_THRESHOLD = 3

# Convert timedelta to seconds for cache timeouts
BAN_WINDOW_SECONDS = int(BAN_WINDOW.total_seconds())
BAN_DURATION_SECONDS = int(BAN_DURATION.total_seconds())

WHITELISTED_IPS = {
    '0.0.0.0',
    '172.18.0.1',
    '127.0.0.1',
    '::1',
}

BLACKLISTED_IPS = set()

def get_client_ip(request) -> Optional[str]:
    x_forwarded_for = request.META.get("HTTP_X_FORWARDED_FOR")
    if x_forwarded_for:
        ip = x_forwarded_for.split(",")[0].strip()
    else:
        ip = request.META.get("REMOTE_ADDR")
    return ip

def is_ip_banned(ip : str) -> Tuple[bool, Optional[str]]:
    perm_ban_key = f"perm_ban_{ip}"
    if cache.get(perm_ban_key):
        return True, "permanent"

    temp_ban_key = f"temp_ban_{ip}"
    ban_data = cache.get(temp_ban_key)
    if ban_data:
        return True, "temporary"
    return False, None

def ban_ip(ip : str, reason : str = "Rate limit exceeded", duration : Optional[int] = None):
    ban_duration = duration or BAN_DURATION_SECONDS
    temp_ban_key = f"temp_ban_{ip}"

    ban_count_key = f"ban_count_{ip}"
    ban_count = cache.get(ban_count_key, 0) + 1
    cache.set(ban_count_key, ban_count, timeout=60 * 60 * 24 * 7)

    if ban_count >= PERMANENT_BAN_THRESHOLD:
        perm_ban_key = f"perm_ban_{ip}"
        cache.set(perm_ban_key,
                  {'reason' : f"Repeated violations : ({ban_count}) times",
                  'banned_at' : datetime.now().isoformat()}, timeout=60 * 60 * 24 * 365)
        logger.critical(f"IP {ip} permanently banned after {ban_count} bans.")
        BLACKLISTED_IPS.add(ip)
    else:
        cache.set(temp_ban_key,
                  {'reason' : reason,
                   'banned_at' : datetime.now().isoformat(),
                   'expires_at' : (datetime.now() + timedelta(seconds=ban_duration)).isoformat()},
                  timeout=ban_duration)
        logger.warning(f"IP {ip} temporarily banned for {ban_duration} seconds. Reason: {reason}")


def track_requests(ip : str, endpoint : str) -> bool:
    request_key = f"requests_{ip}"
    endpoint_key = f"endpoint_{ip}_{endpoint}"

    request_count = cache.get(request_key, 0)
    cache.set(request_key, request_count + 1, timeout=BAN_WINDOW_SECONDS)

    endpoint_count = cache.get(endpoint_key, 0)
    cache.set(endpoint_key, endpoint_count + 1, timeout=BAN_WINDOW_SECONDS)

    if request_count >= BAN_THRESHOLD:
        return True

    if endpoint_count >= BAN_THRESHOLD:
        return True

    return False


def detect_suspicious_patterns(request, ip : str) -> Optional[str]:
    user_agent = request.META.get('HTTP_USER_AGENT', '').lower()
    suspicious_agents = ['bot', 'crawler', 'spider', 'curl', 'wget', 'python-requests']
    if any(agent in user_agent for agent in suspicious_agents):
        return f"Suspicious User-Agent: {user_agent}"

    if not user_agent or user_agent == 'unknown':
        return "Missing or unknown User-Agent"

    request_hash = hashlib.md5(
        f"{request.path}{request.body}".encode()
    ).hexdigest()
    pattern_key = f"pattern_{ip}_{request_hash}"
    pattern_count = cache.get(pattern_key, 0) + 1
    cache.set(pattern_key, pattern_count, timeout=300)

    if pattern_count > 20:
        return f"Suspicious request pattern detected for IP {ip}"

    user_id = getattr(request.user, 'id', None)
    if user_id:
        ip_rotation_key = f"ip_rotation_{user_id}_{ip}"
        known_ips = cache.get(ip_rotation_key, set())
        known_ips.add(ip)
        cache.set(ip_rotation_key, known_ips, timeout=60 * 60)

        if len(known_ips) > 5:
            return f"Excessive IP rotation detected for user {user_id}"

    return None

class SecurityMiddleware(MiddlewareMixin):
    def process_request(self, request):
        ip = get_client_ip(request=request)

        if ip in WHITELISTED_IPS:
            return None

        if ip in BLACKLISTED_IPS:
            logger.warning(f"Blocked request from blacklisted IP {ip}")
            return JsonResponse({
                "error": "Forbidden",
                "message": "Your IP address is blacklisted."
            })
        is_banned, ban_type = is_ip_banned(ip)
        if is_banned:
            logger.warning(f"Blocked request from banned IP {ip} ({ban_type} ban)")

            if ban_type == "permanent":
                message = 'Your IP address is permanently banned.'
            else:
                ban_data = cache.get(f"temp_ban_{ip}")
                expires_at = ban_data.get('expires_at') if ban_data else 'unknown'
                message = f'Your IP address is temporarily banned until {expires_at}.'
            return JsonResponse({
                "error": "Forbidden",
                "message": message
            }, status=status.HTTP_429_TOO_MANY_REQUESTS)

        suspicious_reason = detect_suspicious_patterns(request, ip)
        if suspicious_reason:
            logger.warning(f"Suspicious activity from IP {ip}: {suspicious_reason}")
            ban_ip(ip, reason=suspicious_reason)
            return JsonResponse({
                "error": "Suspicious activity detected",
                "message": "Suspicious activity detected from your IP address. You have been temporarily banned."
            }, status=status.HTTP_429_TOO_MANY_REQUESTS)


        endpoint = request.path
        should_ban = track_requests(ip, endpoint)

        if should_ban:
            ban_ip(ip, reason="Rate limit exceeded")
            return JsonResponse({
                "error": "Too Many Requests",
                "message": "You have exceeded the allowed number of requests. You have been temporarily banned."
            }, status=status.HTTP_429_TOO_MANY_REQUESTS)

        return None

    def process_response(self, request, response):
        ip = get_client_ip(request=request)
        if ip not in WHITELISTED_IPS:
            request_key = f"requests_{ip}"
            request_count = cache.get(request_key, 0)
            remaining = max(0, BAN_THRESHOLD - request_count)

            response['X-RateLimit-Limit'] = str(BAN_THRESHOLD)
            response['X-RateLimit-Remaining'] = str(remaining)
            response['X-RateLimit-Reset'] = str(BAN_WINDOW)

        return response

# class APIKeySecurityMiddleware(MiddlewareMixin):

#     PROTECTED_ENDPOINTS = [
#         ''
#     ]

#     def process_request(self, request):
#         requires_api_key = any(
#             request.path.startswith(endpoint) for endpoint in self.PROTECTED_ENDPOINTS
#         )

#         if not requires_api_key:
#             return None

#         api_key = request.META.get('HTTP_X_API_KEY')

#         if not api_key:
#             return JsonResponse({
#                 "error": "Unauthorized",
#                 "message": "API key is required."
#             }, status=status.HTTP_401_UNAUTHORIZED)

#         valid_key_hash = cache.get(f"api_key_{api_key}")

#         if not valid_key_hash:
#             try:
#                 key_obj = APIKey.objects.get(key=api_key, is_active=True)
#                 cache.set(f"api_key_{api_key}", True, timeout=60 * 60)

#                 key_obj.last_used = datetime.now()
#                 key_obj.request_count += 1
#                 key_obj.save(update_fields=['last_used', 'request_count'])
#             except APIKey.DoesNotExist:
#                 ip = get_client_ip(request=request)
#                 logger.warning(f"Invalid API key attempt from {ip}")

#                 failed_key = f"failed_api_key_{ip}"
#                 failed_count = cache.get(failed_key, 0) + 1
#                 cache.set(failed_key, failed_count, timeout=60 * 60)

#                 if failed_count >= 5:
#                     ban_ip(ip, reason="Multiple invalid API key attempts", duration=60 * 60)

#                 return JsonResponse({
#                     "error" : "Invalid API key",
#                     "detail" : "The provided API key is invalid or inactive"
#                 }, status=status.HTTP_401_UNAUTHORIZED)

#         return None

class DDoSProtectionMiddleware(MiddlewareMixin):
    def process_request(self, request):
        ip = get_client_ip(request=request)

        if ip in WHITELISTED_IPS:
            return None

        last_request_key = f"last_request_{ip}"
        last_request_time = cache.get(last_request_key)
        current_time = datetime.now().timestamp()

        if last_request_time:
            time_diff = current_time - last_request_time

            if time_diff < 0.1:
                rapid_fire_key = f"rapid_fire_{ip}"
                rapid_count = cache.get(rapid_fire_key, 0) + 1
                cache.set(rapid_fire_key, rapid_count, timeout=60)

                if rapid_count > 10:
                    ban_ip(ip, reason="DDoS-like behaviour detected", duration=60 * 60 * 12)

                    return JsonResponse({
                        "error" : "DDoS protection triggered",
                        "detail" : "Suspicious request pattern detected"
                    }, status=status.HTTP_429_TOO_MANY_REQUESTS)
        cache.set(last_request_key, current_time, timeout=60)

        return None
