from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView
from django.utils import timezone
from accounts.models import User
from accounts.permissions import IsAdmin
from .models import Task
from .serializers import TaskSerializer


class TaskViewSet(viewsets.ModelViewSet):
    serializer_class = TaskSerializer

    def get_queryset(self):
        user = self.request.user
        if user.role == User.Role.ADMIN:
            return Task.objects.select_related('project', 'assigned_to', 'created_by')
        return Task.objects.filter(assigned_to=user).select_related(
            'project', 'assigned_to', 'created_by'
        )

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)

    def get_permissions(self):
        if self.action in ['create', 'destroy']:
            return [IsAdmin()]
        if self.action in ['update', 'partial_update']:
            user = self.request.user
            if user.role == User.Role.ADMIN:
                return super().get_permissions()
            return super().get_permissions()
        return super().get_permissions()

    def update(self, request, *args, **kwargs):
        user = request.user
        if user.role != User.Role.ADMIN:
            instance = self.get_object()
            allowed = {'status'}
            if set(request.data.keys()) - allowed:
                return Response(
                    {'detail': 'Members can only update task status.'},
                    status=status.HTTP_403_FORBIDDEN,
                )
            if instance.assigned_to != user:
                return Response(
                    {'detail': 'You can only update your own tasks.'},
                    status=status.HTTP_403_FORBIDDEN,
                )
        return super().update(request, *args, **kwargs)

    @action(detail=True, methods=['patch'])
    def update_status(self, request, pk=None):
        task = self.get_object()
        user = request.user
        if user.role != User.Role.ADMIN and task.assigned_to != user:
            return Response(
                {'detail': 'Not allowed.'},
                status=status.HTTP_403_FORBIDDEN,
            )
        new_status = request.data.get('status')
        if new_status not in dict(Task.Status.choices):
            return Response(
                {'detail': 'Invalid status.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        task.status = new_status
        task.save()
        return Response(TaskSerializer(task).data)


class DashboardStatsView(APIView):
    def get(self, request):
        user = request.user
        today = timezone.now().date()

        if user.role == User.Role.ADMIN:
            tasks = Task.objects.all()
        else:
            tasks = Task.objects.filter(assigned_to=user)

        total = tasks.count()
        completed = tasks.filter(status=Task.Status.DONE).count()
        pending = tasks.exclude(status=Task.Status.DONE).count()
        overdue = tasks.exclude(status=Task.Status.DONE).filter(deadline__lt=today).count()

        return Response({
            'total_tasks': total,
            'completed_tasks': completed,
            'pending_tasks': pending,
            'overdue_tasks': overdue,
        })
