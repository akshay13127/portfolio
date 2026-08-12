from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):

    dependencies = [
        ('projects', '0002_skills_experience_testimonials_photos'),
        ('auth', '0012_alter_user_first_name_max_length'),
    ]

    operations = [
        # ── Failed Projects ───────────────────────────────────────────────────
        migrations.CreateModel(
            name='FailedProject',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False)),
                ('title', models.CharField(max_length=200)),
                ('year', models.CharField(max_length=10)),
                ('what_it_was', models.TextField(help_text='What were you trying to build?')),
                ('what_went_wrong', models.TextField(help_text='What actually happened?')),
                ('what_i_learned', models.TextField(help_text='Key lessons extracted')),
                ('tech_stack', models.JSONField(default=list)),
                ('emoji', models.CharField(max_length=10, default='💀')),
                ('order', models.PositiveIntegerField(default=0)),
                ('owner', models.ForeignKey(on_delete=django.db.models.deletion.CASCADE,
                    related_name='failed_projects', to='auth.user')),
            ],
            options={'ordering': ['order', '-id']},
        ),
        # ── Currently Learning ────────────────────────────────────────────────
        migrations.CreateModel(
            name='LearningItem',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False)),
                ('title', models.CharField(max_length=200)),
                ('resource_type', models.CharField(
                    max_length=20,
                    choices=[('course','Course'),('book','Book'),('video','Video'),
                             ('docs','Docs'),('project','Project'),('other','Other')],
                    default='course')),
                ('source', models.CharField(max_length=200, blank=True, help_text='e.g. Udemy, YouTube, Manning')),
                ('url', models.URLField(blank=True)),
                ('progress', models.PositiveIntegerField(default=0, help_text='0-100%')),
                ('status', models.CharField(
                    max_length=20,
                    choices=[('active','Active'),('paused','Paused'),('completed','Completed')],
                    default='active')),
                ('started_at', models.DateField(null=True, blank=True)),
                ('notes', models.TextField(blank=True)),
                ('order', models.PositiveIntegerField(default=0)),
                ('owner', models.ForeignKey(on_delete=django.db.models.deletion.CASCADE,
                    related_name='learning_items', to='auth.user')),
            ],
            options={'ordering': ['order', '-id']},
        ),
        # ── Guestbook ─────────────────────────────────────────────────────────
        migrations.CreateModel(
            name='GuestbookEntry',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False)),
                ('name', models.CharField(max_length=120)),
                ('role', models.CharField(max_length=200, blank=True)),
                ('message', models.TextField(max_length=500)),
                ('emoji', models.CharField(max_length=10, default='👋')),
                ('approved', models.BooleanField(default=False)),
                ('pinned', models.BooleanField(default=False)),
                ('created_at', models.DateTimeField(auto_now_add=True)),
            ],
            options={'ordering': ['-pinned', '-created_at']},
        ),
        # ── Day in My Life ────────────────────────────────────────────────────
        migrations.CreateModel(
            name='DayTimelineItem',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False)),
                ('time', models.CharField(max_length=20, help_text='e.g. 7:00 AM')),
                ('title', models.CharField(max_length=200)),
                ('description', models.TextField(blank=True)),
                ('emoji', models.CharField(max_length=10, default='⏰')),
                ('category', models.CharField(
                    max_length=20,
                    choices=[('morning','Morning'),('work','Deep Work'),('break','Break'),
                             ('learning','Learning'),('evening','Evening'),('other','Other')],
                    default='work')),
                ('order', models.PositiveIntegerField(default=0)),
                ('owner', models.ForeignKey(on_delete=django.db.models.deletion.CASCADE,
                    related_name='day_timeline', to='auth.user')),
            ],
            options={'ordering': ['order']},
        ),
        # ── Architecture Diagrams (stored as ReactFlow JSON) ─────────────────
        migrations.AddField(
            model_name='project',
            name='architecture_nodes',
            field=models.JSONField(default=list, blank=True,
                help_text='ReactFlow nodes array'),
        ),
        migrations.AddField(
            model_name='project',
            name='architecture_edges',
            field=models.JSONField(default=list, blank=True,
                help_text='ReactFlow edges array'),
        ),
    ]
