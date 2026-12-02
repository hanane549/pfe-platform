from django.db import transaction
from django.utils import timezone
from django.utils.dateparse import parse_datetime
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import IsAdmin, IsStudent
from teams.models import Team, TeamMember
from themes.models import Theme

from .models import ChoicePeriod, Preference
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
        period = current_period()
        if not period:
            return Response({'detail': 'No period defined.'}, status=status.HTTP_404_NOT_FOUND)
        return Response(ChoicePeriodSerializer(period).data)


class SubmitPreferencesView(APIView):
    """A confirmed team ranks 3 distinct published themes during the open period."""
    permission_classes = [IsStudent]

    def get(self, request):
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