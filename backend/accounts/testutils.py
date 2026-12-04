from datetime import timedelta

from django.utils import timezone

from accounts.models import User
from assignments.models import ChoicePeriod
from teams.models import Team, TeamMember
from themes.models import Theme


def make_user(email, role, average=None):
    return User.objects.create_user(
        email=email, password='Pass12345', role=role,
        average=average, must_change_password=False)


def make_confirmed_team(students):
    team = Team.objects.create(created_by=students[0], status=Team.STATUS_CONFIRMED)
    for s in students:
        TeamMember.objects.create(team=team, student=s, accepted=True)
    return team


def make_published_theme(supervisor, title):
    return Theme.objects.create(
        title=title, description='d', supervisor=supervisor,
        status=Theme.STATUS_PUBLISHED)


def open_period():
    return ChoicePeriod.objects.create(started_at=timezone.now())


def ended_period():
    return ChoicePeriod.objects.create(
        started_at=timezone.now() - timedelta(days=4))