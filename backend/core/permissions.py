from rest_framework.permissions import SAFE_METHODS, BasePermission


def is_admin(user):
    return bool(user and user.is_authenticated and (user.is_staff or user.role == 'admin'))


class IsAdmin(BasePermission):
    message = 'Only admins can do this.'

    def has_permission(self, request, view):
        return is_admin(request.user)


class IsAdminOrReadOnly(BasePermission):
    message = 'Only admins can change this.'

    def has_permission(self, request, view):
        return request.method in SAFE_METHODS or is_admin(request.user)


class IsApprovedVendor(BasePermission):
    """A signed-in vendor whose shop an admin has approved."""

    message = 'Only approved vendors can do this.'

    def has_permission(self, request, view):
        user = request.user
        if not (user and user.is_authenticated and user.role == 'vendor'):
            return False
        vendor = getattr(user, 'vendor', None)
        return bool(vendor and vendor.is_approved)
