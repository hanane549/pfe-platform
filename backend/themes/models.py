from django.conf import settings
from django.core.exceptions import ValidationError
from django.db import models

MAX_THEMES_PER_SUPERVISOR = 3


class Theme(models.Model):
    STATUS_PROPOSED = 'proposed'
    STATUS_VALIDATED = 'validated'
    STATUS_PUBLISHED = 'published'
    STATUS_REJECTED = 'rejected'
    STATUS_CHANGES = 'changes_requested'

    STATUSES = [
        (STATUS_PROPOSED, 'Propose'),
        (STATUS_VALIDATED, 'Valide'),
        (STATUS_PUBLISHED, 'Publie'),
        (STATUS_REJECTED, 'Refuse'),
        (STATUS_CHANGES, 'Modification demandee'),
    ]

    title = models.CharField(max_length=255)
    description = models.TextField()
    domain = models.CharField(max_length=100, blank=True)
    admin_comment = models.TextField(blank=True)
    supervisor = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='themes',
    )
    status = models.CharField(max_length=20, choices=STATUSES, default=STATUS_PROPOSED)
    created_at = models.DateTimeField(auto_now_add=True)
    published_at = models.DateTimeField(null=True, blank=True)

    def clean(self):
        if self.supervisor_id and self.supervisor.role != 'supervisor':
            raise ValidationError('The owner of a theme must be a supervisor.')
        if self._state.adding and self.supervisor_id:
            count = (Theme.objects.filter(supervisor_id=self.supervisor_id)
                     .exclude(status='rejected').count())
            if count >= MAX_THEMES_PER_SUPERVISOR:
                raise ValidationError('A supervisor cannot propose more than 3 themes.')

    def __str__(self):
        return f"{self.title} ({self.status})"