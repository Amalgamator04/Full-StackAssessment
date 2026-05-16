from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from django.db.models import Count
from accounts.models import User
from projects.models import Project
from .models import Task


def format_minutes(minutes):
    hours = minutes // 60
    mins = minutes % 60
    if hours and mins:
        return f'{hours}h {mins}m'
    if hours:
        return f'{hours}h'
    return f'{mins}m'


class WorkSummaryView(APIView):
    """Per-member completed tasks and total time = time_per_task × tasks done."""

    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        projects = Project.objects.all().order_by('title')

        if user.role == User.Role.ADMIN:
            members = User.objects.filter(role=User.Role.MEMBER).order_by('username')
        else:
            members = User.objects.filter(pk=user.pk)

        project_headers = []
        for p in projects:
            project_headers.append({
                'id': p.id,
                'title': p.title,
                'time_per_task': p.time_per_task,
                'time_per_task_display': format_minutes(p.time_per_task),
                'tasks_quota_per_member': p.tasks_quota_per_member,
            })

        completed_qs = (
            Task.objects.filter(status=Task.Status.DONE, assigned_to__isnull=False)
            .values('assigned_to', 'project')
            .annotate(count=Count('id'))
        )
        count_map = {}
        for row in completed_qs:
            count_map[(row['assigned_to'], row['project'])] = row['count']

        member_rows = []
        for member in members:
            by_project = []
            total_completed = 0
            total_minutes = 0

            for p in projects:
                done = count_map.get((member.id, p.id), 0)
                project_minutes = p.time_per_task * done
                quota = p.tasks_quota_per_member

                by_project.append({
                    'project_id': p.id,
                    'completed_tasks': done,
                    'time_per_task': p.time_per_task,
                    'total_minutes': project_minutes,
                    'total_time_display': format_minutes(project_minutes),
                    'tasks_quota': quota,
                    'quota_met': quota is not None and done >= quota,
                })
                total_completed += done
                total_minutes += project_minutes

            member_rows.append({
                'id': member.id,
                'username': member.username,
                'by_project': by_project,
                'total_completed': total_completed,
                'total_minutes': total_minutes,
                'total_time_display': format_minutes(total_minutes),
            })

        return Response({
            'projects': project_headers,
            'members': member_rows,
        })
