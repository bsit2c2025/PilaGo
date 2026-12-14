from rest_framework.permissions import BasePermission

from .models import UserRole


class IsTerminalAdmin(BasePermission):
    message = 'Administrator access is required.'

    def has_permission(self, request, view):
        user = request.user
        return bool(
            user
            and user.is_authenticated
            and user.is_active
            and getattr(user, 'role', None) == UserRole.ADMIN
        )
