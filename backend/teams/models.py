from django.conf import settings
from django.db import models

TEAM_SIZE = 3


class Team(models.Model):
    STATUS_PENDING = 'pending'
    STATUS_CONFIRMED = 'confirmed'

    STATUSES = [
        (STATUS_PENDING, 'En attente'),
        (STATUS_CONFIRMED, 'Confirmee'),
    ]

    status = models.CharField(max_length=20, choices=STATUSES, default=STATUS_PENDING)
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='created_teams',
    )
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Team {self.pk} ({self.status})"


class TeamMember(models.Model):
    team = models.ForeignKey(Team, on_delete=models.CASCADE, related_name='members')
    student = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,

        related_name='team_membership',
    )
    accepted = models.BooleanField(default=False)
    joined_at = models.DateTimeField(null=True, blank=True)

    def __str__(self):
        return f"{self.student.email} in team {self.team_id}"