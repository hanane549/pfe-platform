from datetime import timedelta
from django.conf import settings
from django.db import models
from django.utils import timezone

from teams.models import Team
from themes.models import Theme

PERIOD_HOURS = 72


class ChoicePeriod(models.Model):
    started_at = models.DateTimeField()
    created_at = models.DateTimeField(auto_now_add=True)
    processed_at = models.DateTimeField(null=True, blank=True)
    
    @property
    def ends_at(self):
        return self.started_at + timedelta(hours=PERIOD_HOURS)

    def is_open(self):
        return self.started_at <= timezone.now() < self.ends_at

    def __str__(self):
        return f"Period {self.started_at} -> {self.ends_at}"


class Preference(models.Model):
    team = models.ForeignKey(Team, on_delete=models.CASCADE, related_name='preferences')
    theme = models.ForeignKey(Theme, on_delete=models.CASCADE, related_name='preferences')
    rank = models.PositiveSmallIntegerField()
    submitted_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=['team', 'rank'], name='unique_team_rank'),
            models.UniqueConstraint(fields=['team', 'theme'], name='unique_team_theme'),
        ]
        ordering = ['team', 'rank']

    def __str__(self):
        return f"Team {self.team_id} #{self.rank} -> {self.theme_id}"


    


class Assignment(models.Model):
    team = models.OneToOneField(Team, on_delete=models.CASCADE, related_name='assignment')
    theme = models.OneToOneField(Theme, on_delete=models.CASCADE, related_name='assignment')
    assigned_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, null=True, on_delete=models.SET_NULL, related_name='+'
    )
    assigned_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Team {self.team_id} -> Theme {self.theme_id}"