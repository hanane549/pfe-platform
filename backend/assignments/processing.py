from django.db import transaction
from django.utils import timezone

from teams.models import Team

from .models import Assignment, ChoicePeriod, Preference
from .ranking import team_key


def process_period(period):
    """Automatic assignment, run once when the period has ended."""
    with transaction.atomic():
        period = ChoicePeriod.objects.select_for_update().get(pk=period.pk)
        if period.processed_at:
            return 0

        created = 0
        for rank in (1, 2, 3):
            taken_teams = set(Assignment.objects.values_list('team_id', flat=True))
            taken_themes = set(Assignment.objects.values_list('theme_id', flat=True))
            prefs = (
                Preference.objects
                .filter(rank=rank,
                        team__status=Team.STATUS_CONFIRMED,
                        theme__status='published')
                .exclude(team_id__in=taken_teams)
                .exclude(theme_id__in=taken_themes)
                .select_related('team', 'theme')
                .prefetch_related('team__members__student')
            )
            winners = {}
            for p in prefs:
                best, second = team_key(p.team)
                key = (best, second, -p.team_id)
                current = winners.get(p.theme_id)
                if current is None or key > current[0]:
                    winners[p.theme_id] = (key, p)
            for _, p in winners.values():
                Assignment.objects.create(team=p.team, theme=p.theme, assigned_by=None)
                created += 1

        period.processed_at = timezone.now()
        period.save()
        return created


def ensure_processed():
    period = ChoicePeriod.objects.order_by('-started_at').first()
    if period and timezone.now() >= period.ends_at and not period.processed_at:
        process_period(period)