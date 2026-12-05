from django.core.management.base import BaseCommand
from django.utils import timezone

from accounts.models import User
from assignments.models import ChoicePeriod
from teams.models import Team, TeamMember
from themes.models import Theme

PWD = 'Demo12345'
STUDENTS = [
    ('student1@univ.dz@univ.dz', 'Chaimaa', 'Sediri', 14.5),
    ('student2@univ.dz@univ.dz', 'Sara', 'Zorgani', 13.2),
    ('student3@univ.dz@univ.dz', 'Hanane', 'Bouhi', 15.1),
    ('student4@univ.dz@univ.dz', 'Lina', 'Bouzid', 12.8),
    ('student5@univ.dz@univ.dz', 'Fatima', 'Simhfoud', 15.1),
    ('student6@univ.dz@univ.dz', 'Nora', 'Salhi', 14.0),
]
THEMES = [
    ('Detection de fraude bancaire', 'Intelligence artificielle'),
    ('Analyse de sentiments en arabe algerien', 'Traitement du langage'),
    ('Chatbot d orientation universitaire', 'Intelligence artificielle'),
]


class Command(BaseCommand):
    help = 'Fill the database with demo data'

    def handle(self, *args, **opts):
        def mk(email, first, last, role, avg=None):
            u, _ = User.objects.get_or_create(email=email, defaults={
                'first_name': first, 'last_name': last, 'role': role,
                'average': avg, 'must_change_password': False})
            u.set_password(PWD)
            u.save()
            return u

        prof = mk('prof1@univ.dz', 'Youcef', 'Yahiatene', 'supervisor')
        studs = [mk(e, f, l, 'student', a) for e, f, l, a in STUDENTS]
        for title, dom in THEMES:
            Theme.objects.get_or_create(title=title, defaults={
                'description': 'Description du theme ' + title,
                'domain': dom, 'supervisor': prof,
                'status': Theme.STATUS_PUBLISHED,
                'published_at': timezone.now()})
        if not Team.objects.exists():
            for group in (studs[:3], studs[3:]):
                t = Team.objects.create(created_by=group[0],
                                        status=Team.STATUS_CONFIRMED)
                for s in group:
                    TeamMember.objects.create(team=t, student=s, accepted=True)
        if not ChoicePeriod.objects.exists():
            ChoicePeriod.objects.create(started_at=timezone.now())
        self.stdout.write(self.style.SUCCESS(
            f'Done. Password for all demo accounts: {PWD}'))