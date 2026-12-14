from .models import AuditLog


def record_audit(request, action_type, details, *, terminal=None, reason='', device_signature=None):
    user = getattr(request, 'user', None)
    authenticated = bool(user and user.is_authenticated)
    actor_name = (
        user.get_full_name() or user.get_username()
        if authenticated
        else 'Public / System'
    )
    actor_role = getattr(user, 'role', '') if authenticated else 'PUBLIC'
    remote_addr = request.META.get('HTTP_X_FORWARDED_FOR', '').split(',')[0].strip()
    remote_addr = remote_addr or request.META.get('REMOTE_ADDR', '')
    user_agent = request.META.get('HTTP_USER_AGENT', '')

    return AuditLog.objects.create(
        actor=user if authenticated else None,
        actor_name=actor_name,
        actor_role=actor_role,
        terminal=terminal,
        action_type=action_type,
        details=details,
        reason=reason,
        device_signature=(device_signature or ' • '.join(part for part in (remote_addr, user_agent) if part))[:300],
    )
