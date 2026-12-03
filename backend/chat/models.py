from django.conf import settings
from django.core.exceptions import ValidationError
from django.db import models

from assignments.models import Assignment

ALLOWED_EXTENSIONS = ('.pdf', '.doc', '.docx')
MAX_FILE_SIZE = 10 * 1024 * 1024  # 10 MB


def validate_file(f):
    name = f.name.lower()
    if not name.endswith(ALLOWED_EXTENSIONS):
        raise ValidationError('Only PDF and Word files are allowed.')
    if f.size > MAX_FILE_SIZE:
        raise ValidationError('File too large (max 10 MB).')


class Conversation(models.Model):
    assignment = models.OneToOneField(
        Assignment, on_delete=models.CASCADE, related_name='conversation')
    created_at = models.DateTimeField(auto_now_add=True)

    def participants(self):
        users = [m.student for m in self.assignment.team.members.select_related('student')]
        users.append(self.assignment.theme.supervisor)
        return users

    def has_participant(self, user):
        return any(u.pk == user.pk for u in self.participants())


class Message(models.Model):
    conversation = models.ForeignKey(
        Conversation, on_delete=models.CASCADE, related_name='messages')
    sender = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='+')
    content = models.TextField(blank=True)
    file = models.FileField(upload_to='chat/%Y/%m/', null=True, blank=True,
                            validators=[validate_file])
    file_name = models.CharField(max_length=255, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['created_at']