from rest_framework.permissions import SAFE_METHODS, BasePermission

# Rôles autorisés à gérer les comptes (mêmes rôles que l'onglet « Administration »
# de la page Utilisateurs du tableau de bord).
ROLES_ADMIN = ("DG", "SG", "CD")


def est_admin(user):
    return bool(
        user
        and user.is_authenticated
        and (user.is_superuser or getattr(user, "role", None) in ROLES_ADMIN)
    )


class EstAdmin(BasePermission):
    """Réservé aux superusers et aux rôles DG, SG, CD."""

    message = "Action réservée aux administrateurs (DG, SG, CD)."

    def has_permission(self, request, view):
        return est_admin(request.user)

    def has_object_permission(self, request, view, obj):
        # Un compte superuser ne peut être modifié que par un superuser.
        if getattr(obj, "is_superuser", False) and not request.user.is_superuser:
            return False
        return True


class LectureConnecteEcritureAdmin(EstAdmin):
    """Lecture pour tout compte connecté, modification réservée aux administrateurs."""

    def has_permission(self, request, view):
        if not (request.user and request.user.is_authenticated):
            return False
        return request.method in SAFE_METHODS or est_admin(request.user)

    def has_object_permission(self, request, view, obj):
        if request.method in SAFE_METHODS:
            return True
        return super().has_object_permission(request, view, obj)
