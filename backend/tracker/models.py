from django.db import models
from django.contrib.auth.models import User


class DailyProject(models.Model):
    DOMAIN_CHOICES = [
        ('backend',  'Backend'),
        ('frontend', 'Frontend'),
        ('devops',   'DevOps'),
        ('ai',       'AI/ML'),
    ]
    STATUS_CHOICES = [
        ('planned',     'Planned'),
        ('in_progress', 'In Progress'),
        ('done',        'Done'),
        ('skipped',     'Skipped'),
    ]

    owner        = models.ForeignKey(User, on_delete=models.CASCADE, related_name='daily_projects')
    day_number   = models.PositiveIntegerField()
    domain       = models.CharField(max_length=20, choices=DOMAIN_CHOICES)
    title        = models.CharField(max_length=200)
    concept      = models.CharField(max_length=300)
    stack        = models.JSONField(default=list)
    status       = models.CharField(max_length=20, choices=STATUS_CHOICES, default='planned')
    notes        = models.TextField(blank=True)
    github_url   = models.URLField(blank=True)
    hours_spent  = models.DecimalField(max_digits=4, decimal_places=1, default=0)
    date         = models.DateField(null=True, blank=True)
    created_at   = models.DateTimeField(auto_now_add=True)
    updated_at   = models.DateTimeField(auto_now=True)

    class Meta:
        ordering        = ['day_number']
        unique_together = [['owner', 'day_number']]

    def __str__(self):
        return f"Day {self.day_number}: {self.title}"
