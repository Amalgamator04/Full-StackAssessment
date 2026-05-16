from django.conf import settings
from django.db import models


class Project(models.Model):
    title = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    time_per_task = models.PositiveIntegerField(
        default=60,
        help_text='Minutes credited per completed task on this project',
    )
    tasks_quota_per_member = models.PositiveIntegerField(
        null=True,
        blank=True,
        help_text='Target number of completed tasks per member (e.g. 50)',
    )
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='projects',
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return self.title
