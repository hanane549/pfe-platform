from django.core.management.base import BaseCommand

from announcements.models import Announcement
from assignments.models import Assignment, ChoicePeriod, Preference
from chat.models import Conversation, Message
from documents.models import Document
from teams.models import Team, TeamMember
from themes.models import Theme


class Command(BaseCommand):
    help = 'Reset the PFE workflow (themes, teams, period, chat) but keep all accounts.'

    def add_arguments(self, parser):
        parser.add_argument('--keep-posts', action='store_true',
                            help='Keep announcements and documents')

    def handle(self, *args, **opts):
        Message.objects.all().delete()
        Conversation.objects.all().delete()
        Assignment.objects.all().delete()
        Preference.objects.all().delete()
        ChoicePeriod.objects.all().delete()
        TeamMember.objects.all().delete()
        Team.objects.all().delete()
        Theme.objects.all().delete()
        if not opts['keep_posts']:
            Announcement.objects.all().delete()
            Document.objects.all().delete()
        self.stdout.write(self.style.SUCCESS(
            'Workflow reset. Accounts are untouched.'))