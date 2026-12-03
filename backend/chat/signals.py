from django.db.models.signals import post_save
from django.dispatch import receiver

from assignments.models import Assignment

from .models import Conversation


@receiver(post_save, sender=Assignment)
def create_conversation(sender, instance, created, **kwargs):
    if created:
        Conversation.objects.get_or_create(assignment=instance)