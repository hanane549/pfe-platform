from rest_framework.permissions import BasePermission


class HasRole(BasePermission):
    allowed_role = None

    def has_permission(self, request, view):
        user = request.user
        return bool(
            user
            and user.is_authenticated
            and user.role == self.allowed_role
        )


class IsAdmin(HasRole):
    allowed_role = 'admin'


class IsSupervisor(HasRole):
    allowed_role = 'supervisor'


class IsStudent(HasRole):
    allowed_role = 'student'
