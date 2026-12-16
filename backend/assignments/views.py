from django.db import IntegrityError, transaction
from django.utils import timezone
from django.utils.dateparse import parse_datetime
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import IsAdmin, IsStudent, IsSupervisor
from teams.models import Team, TeamMember
from themes.models import Theme

from .models import Assignment, ChoicePeriod, Preference
from .processing import ensure_processed
from .ranking import team_key
from .serializers import ChoicePeriodSerializer, PreferenceSerializer


def current_period():
    return ChoicePeriod.objects.order_by('-started_at').first()


class StartPeriodView(APIView):
    """Admin opens the 72h choice period (now, or at a given started_at)."""
    permission_classes = [IsAdmin]

    def post(self, request):
        started_at = request.data.get('started_at')
        if started_at:
            started_at = parse_datetime(started_at)
            if started_at is None:
                return Response({'detail': 'Invalid started_at.'},
                                status=status.HTTP_400_BAD_REQUEST)
        else:
            started_at = timezone.now()

        existing = current_period()
        if existing and timezone.now() < existing.ends_at:
            return Response({'detail': 'A period is already active or scheduled.'},
                            status=status.HTTP_400_BAD_REQUEST)

        period = ChoicePeriod.objects.create(started_at=started_at)
        return Response(ChoicePeriodSerializer(period).data, status=status.HTTP_201_CREATED)


class CurrentPeriodView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        ensure_processed()
        period = current_period()
        if not period:
            return Response({'detail': 'No period defined.'}, status=status.HTTP_404_NOT_FOUND)
        return Response(ChoicePeriodSerializer(period).data)


class SubmitPreferencesView(APIView):
    """Only the team leader ranks 3 distinct published themes during the open period."""
    permission_classes = [IsStudent]

    def get(self, request):
        ensure_processed()
        membership = TeamMember.objects.filter(student=request.user).first()
        if not membership:
            return Response([])
        prefs = Preference.objects.filter(team=membership.team).select_related('theme')
        return Response(PreferenceSerializer(prefs, many=True).data)

    def post(self, request):
        period = current_period()
        if not period or not period.is_open():
            return Response({'detail': 'The choice period is not open.'},
                            status=status.HTTP_400_BAD_REQUEST)

        membership = TeamMember.objects.select_related('team').filter(student=request.user).first()
        if not membership or membership.team.status != Team.STATUS_CONFIRMED:
            return Response({'detail': 'Your team must be confirmed.'},
                            status=status.HTTP_400_BAD_REQUEST)
        if membership.team.created_by_id != request.user.id:
            return Response({'detail': "Seul le chef d'equipe peut classer les themes."},
                            status=status.HTTP_403_FORBIDDEN)

        theme_ids = request.data.get('themes', [])
        if not isinstance(theme_ids, list) or len(theme_ids) != 3:
            return Response({'detail': 'Provide exactly 3 theme ids, ordered by preference.'},
                            status=status.HTTP_400_BAD_REQUEST)
        if len(set(theme_ids)) != 3:
            return Response({'detail': 'The 3 themes must be distinct.'},
                            status=status.HTTP_400_BAD_REQUEST)

        themes = Theme.objects.filter(id__in=theme_ids, status=Theme.STATUS_PUBLISHED)
        if themes.count() != 3:
            return Response({'detail': 'All themes must exist and be published.'},
                            status=status.HTTP_400_BAD_REQUEST)
        by_id = {t.id: t for t in themes}

        team = membership.team
        with transaction.atomic():
            Preference.objects.filter(team=team).delete()
            for rank, tid in enumerate(theme_ids, start=1):
                Preference.objects.create(team=team, theme=by_id[tid], rank=rank)

        prefs = Preference.objects.filter(team=team).select_related('theme')
        return Response(PreferenceSerializer(prefs, many=True).data,
                        status=status.HTTP_201_CREATED)


class RequestsView(APIView):
    """Admin: for each published theme, candidate teams sorted by priority."""
    permission_classes = [IsAdmin]

    def get(self, request):
        ensure_processed()
        assigned_teams = set(Assignment.objects.values_list('team_id', flat=True))
        result = []
        for theme in Theme.objects.filter(status=Theme.STATUS_PUBLISHED):
            prefs = (Preference.objects.filter(theme=theme)
                     .select_related('team').prefetch_related('team__members__student'))
            candidates = []
            for p in prefs:
                if p.team_id in assigned_teams:
                    continue
                best, second = team_key(p.team)
                candidates.append({
                    'team': p.team_id, 'rank': p.rank,
                    'best_average': float(best), 'second_average': float(second),
                    '_key': (best, second),
                })
            candidates.sort(key=lambda c: c['_key'], reverse=True)
            for c in candidates:
                c.pop('_key')
            result.append({
                'theme': theme.id, 'title': theme.title,
                'assigned': hasattr(theme, 'assignment'),
                'candidates': candidates,
            })
        return Response(result)


class AssignView(APIView):
    """Admin assigns a theme to a team: one theme per team, one team per theme."""
    permission_classes = [IsAdmin]

    def post(self, request):
        team_id = request.data.get('team')
        theme_id = request.data.get('theme')
        warning = None
        try:
            with transaction.atomic():
                team = Team.objects.select_for_update().filter(pk=team_id).first()
                theme = Theme.objects.select_for_update().filter(pk=theme_id).first()
                if not team or team.status != Team.STATUS_CONFIRMED:
                    return Response({'detail': 'Team must exist and be confirmed.'},
                                    status=status.HTTP_400_BAD_REQUEST)
                if not theme or theme.status != Theme.STATUS_PUBLISHED:
                    return Response({'detail': 'Theme must exist and be published.'},
                                    status=status.HTTP_400_BAD_REQUEST)
                if Assignment.objects.filter(theme=theme).exists():
                    return Response({'detail': 'This theme is already assigned.'},
                                    status=status.HTTP_409_CONFLICT)
                if Assignment.objects.filter(team=team).exists():
                    return Response({'detail': 'This team already has a theme.'},
                                    status=status.HTTP_409_CONFLICT)

                my_key = team_key(team)
                assigned_teams = set(Assignment.objects.values_list('team_id', flat=True))
                others = (Preference.objects.filter(theme=theme).exclude(team=team)
                          .select_related('team').prefetch_related('team__members__student'))
                for p in others:
                    if p.team_id not in assigned_teams and team_key(p.team) > my_key:
                        warning = f'Team {p.team_id} has a higher priority for this theme.'
                        break

                assignment = Assignment.objects.create(
                    team=team, theme=theme, assigned_by=request.user)
        except IntegrityError:
            return Response({'detail': 'Double assignment prevented.'},
                            status=status.HTTP_409_CONFLICT)

        data = {'team': team.id, 'theme': theme.id, 'assigned_at': assignment.assigned_at}
        if warning:
            data['warning'] = warning
        return Response(data, status=status.HTTP_201_CREATED)


class MyAssignmentView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        ensure_processed()
        user = request.user
        if user.role == 'student':
            qs = Assignment.objects.filter(team__members__student=user)
        elif user.role == 'supervisor':
            qs = Assignment.objects.filter(theme__supervisor=user)
        else:
            qs = Assignment.objects.all()
        return Response([
            {'team': a.team_id, 'theme': a.theme_id, 'title': a.theme.title,
             'supervisor': a.theme.supervisor.email, 'assigned_at': a.assigned_at}
            for a in qs.select_related('theme__supervisor')
        ])


class UnassignedView(APIView):
    """Admin: confirmed teams without a theme, and the themes still free."""
    permission_classes = [IsAdmin]

    def get(self, request):
        ensure_processed()
        taken_teams = set(Assignment.objects.values_list('team_id', flat=True))
        taken_themes = set(Assignment.objects.values_list('theme_id', flat=True))
        teams = (Team.objects.filter(status=Team.STATUS_CONFIRMED)
                 .exclude(id__in=taken_teams).prefetch_related('members__student'))
        free = (Theme.objects.filter(status=Theme.STATUS_PUBLISHED)
                .exclude(id__in=taken_themes).select_related('supervisor'))
        return Response({
            'teams': [{
                'team': t.id,
                'members': [m.student.email for m in t.members.all()],
                'has_preferences': t.preferences.exists(),
            } for t in teams],
            'free_themes': [{'theme': th.id, 'title': th.title,
                             'supervisor': th.supervisor.email} for th in free],
        })

class OverviewView(APIView):
    """Admin: every team with status, members and assigned theme."""
    permission_classes = [IsAdmin]

    def get(self, request):
        ensure_processed()
        teams = (Team.objects.prefetch_related('members__student', 'preferences')
                 .select_related('assignment__theme__supervisor'))
        data = []
        for t in teams:
            a = getattr(t, 'assignment', None)
            data.append({
                'team': t.id,
                'status': t.status,
                'members': [m.student.email for m in t.members.all()],
                'has_preferences': t.preferences.exists(),
                'theme': a.theme.title if a else None,
                'supervisor': a.theme.supervisor.email if a else None,
            })
        return Response(data)



class SupervisorTeamsView(APIView):
    """Supervisor: teams assigned to his themes."""
    permission_classes = [IsSupervisor]

    def get(self, request):
        ensure_processed()
        qs = (Assignment.objects.filter(theme__supervisor=request.user)
              .select_related('theme', 'team').prefetch_related('team__members__student'))
        return Response([{
            'theme': a.theme.title,
            'team': a.team_id,
            'members': [{'email': m.student.email,
                         'name': f'{m.student.first_name} {m.student.last_name}'.strip()}
                        for m in a.team.members.all()],
            'conversation': getattr(a, 'conversation', None) and a.conversation.id,
        } for a in qs])   
class ClosePeriodView(APIView):
    """Admin: close the period now and run the automatic assignment."""
    permission_classes = [IsAdmin]

    def post(self, request):
        from datetime import timedelta
        period = current_period()
        if not period or not period.is_open():
            return Response({'detail': 'No open period.'},
                            status=status.HTTP_400_BAD_REQUEST)
        period.started_at = timezone.now() - timedelta(hours=72, seconds=1)
        period.save()
        ensure_processed()
        return Response(ChoicePeriodSerializer(period).data)


class StatsView(APIView):
    permission_classes = [IsAdmin]

    def get(self, request):
        from accounts.models import User
        ensure_processed()
        teams = Team.objects.filter(status=Team.STATUS_CONFIRMED)
        period = current_period()
        submitted = (Preference.objects.filter(team__in=teams)
                     .values('team').distinct().count())
        return Response({
            'students': User.objects.filter(role='student').count(),
            'teams_confirmed': teams.count(),
            'teams_pending': Team.objects.filter(status=Team.STATUS_PENDING).count(),
            'themes_published': Theme.objects.filter(status=Theme.STATUS_PUBLISHED).count(),
            'themes_to_review': Theme.objects.filter(status=Theme.STATUS_PROPOSED).count(),
            'supervisors': User.objects.filter(role='supervisor', is_active=True).count(),
            'submitted': submitted,
            'assigned': Assignment.objects.count(),
            'period': ChoicePeriodSerializer(period).data if period else None,
        })