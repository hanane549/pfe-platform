from django.conf import settings
from django.db import models

from chat.models import validate_file


class Announcement(models.Model):
    TARGET_ALL = 'all'
    TARGET_STUDENT = 'student'
    TARGET_SUPERVISOR = 'supervisor'
    TARGETS = [
        (TARGET_ALL, 'Tous'),
        (TARGET_STUDENT, 'Etudiants'),
        (TARGET_SUPERVISOR, 'Encadrants'),
    ]

    title = models.CharField(max_length=255)
    content = models.TextField()
    target = models.CharField(max_length=20, choices=TARGETS, default=TARGET_ALL)
    file = models.FileField(upload_to='announcements/%Y/%m/', null=True, blank=True,
                            validators=[validate_file])
    file_name = models.CharField(max_length=255, blank=True)
    author = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE,
                               related_name='+')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']