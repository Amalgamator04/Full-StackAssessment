from django.contrib import admin
from .models import Project


@admin.register(Project)
class ProjectAdmin(admin.ModelAdmin):
    list_display = ['title', 'time_per_task', 'tasks_quota_per_member', 'created_by', 'created_at']
    search_fields = ['title']
