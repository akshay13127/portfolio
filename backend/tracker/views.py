from rest_framework import viewsets, permissions
from .models import DailyProject
from .serializers import DailyProjectSerializer


class IsOwnerStaff(permissions.BasePermission):
    """Only staff/owner users can access the tracker."""
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.is_staff)


class DailyProjectViewSet(viewsets.ModelViewSet):
    serializer_class   = DailyProjectSerializer
    permission_classes = [IsOwnerStaff]

    def get_queryset(self):
        return DailyProject.objects.filter(owner=self.request.user)

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)
