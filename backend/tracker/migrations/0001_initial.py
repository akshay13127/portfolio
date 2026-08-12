from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):

    initial = True

    dependencies = [
        ('auth', '0012_alter_user_first_name_max_length'),
    ]

    operations = [
        migrations.CreateModel(
            name='DailyProject',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('day_number', models.PositiveIntegerField()),
                ('domain', models.CharField(
                    choices=[('backend', 'Backend'), ('frontend', 'Frontend'),
                             ('devops', 'DevOps'), ('ai', 'AI/ML')],
                    max_length=20)),
                ('title', models.CharField(max_length=200)),
                ('concept', models.CharField(max_length=300)),
                ('stack', models.JSONField(default=list)),
                ('status', models.CharField(
                    choices=[('planned', 'Planned'), ('in_progress', 'In Progress'),
                             ('done', 'Done'), ('skipped', 'Skipped')],
                    default='planned', max_length=20)),
                ('notes', models.TextField(blank=True)),
                ('github_url', models.URLField(blank=True)),
                ('hours_spent', models.DecimalField(decimal_places=1, default=0, max_digits=4)),
                ('date', models.DateField(blank=True, null=True)),
                ('created_at', models.DateTimeField(auto_now_add=True)),
                ('updated_at', models.DateTimeField(auto_now=True)),
                ('owner', models.ForeignKey(
                    on_delete=django.db.models.deletion.CASCADE,
                    related_name='daily_projects', to='auth.user')),
            ],
            options={
                'ordering': ['day_number'],
                'unique_together': {('owner', 'day_number')},
            },
        ),
    ]
