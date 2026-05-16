from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('projects', '0001_initial'),
    ]

    operations = [
        migrations.AddField(
            model_name='project',
            name='time_per_task',
            field=models.PositiveIntegerField(
                default=60,
                help_text='Minutes credited per completed task on this project',
            ),
        ),
        migrations.AddField(
            model_name='project',
            name='tasks_quota_per_member',
            field=models.PositiveIntegerField(
                blank=True,
                help_text='Target number of completed tasks per member (e.g. 50)',
                null=True,
            ),
        ),
    ]
