from django.db import transaction
from django.utils import timezone
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.models import User
from accounts.permissions import IsStudent

from .models import TEAM_SIZE, Team, TeamMember
from .serializers import TeamSerializer


class CreateTeamView(APIView):
    """A student creates a team by inviting two classmates by email."""
    permission_classes = [IsStudent]

    def post(self, request):
        creator = request.user
        emails = request.data.get('emails', [])

        if not isinstance(emails, list) or len(emails) != TEAM_SIZE - 1:
            return Response({'detail': 'Provide exactly 2 classmate emails.'},
                            status=status.HTTP_400_BAD_REQUEST)

        emails = [str(e).strip().lower() for e in emails]
        if len(set(emails)) != len(emails) or creator.email.lower() in emails:
            return Response({'detail': 'Emails must be distinct and different from yours.'},
                            status=status.HTTP_400_BAD_REQUEST)

        students = list(User.objects.filter(email__in=emails, role=User.ROLE_STUDENT))
        if len(students) != len(emails):

            return Response({'detail': 'Each email must belong to an existing student account.'},
                            status=status.HTTP_400_BAD_REQUEST)

        with transaction.atomic():
            everyone = [creator] + students
            busy = TeamMember.objects.select_for_update().filter(student__in=everyone)
            if busy.exists():
                return Response({'detail': 'A student already belongs to a team.'},
                                status=status.HTTP_400_BAD_REQUEST)

            team = Team.objects.create(created_by=creator)
            TeamMember.objects.create(team=team, student=creator,
                                      accepted=True, joined_at=timezone.now())
            for s in students:
                TeamMember.objects.create(team=team, student=s)

        return Response(TeamSerializer(team).data, status=status.HTTP_201_CREATED)


class MyTeamView(APIView):
    permission_classes = [IsStudent]

    def get(self, request):
        membership = TeamMember.objects.select_related('team').filter(student=request.user).first()
        if not membership:
            return Response({'detail': 'You do not belong to any team.'},
                            status=status.HTTP_404_NOT_FOUND)
        return Response(TeamSerializer(membership.team).data)


class AcceptInvitationView(APIView):
    """An invited student accepts. When all 3 accepted, the team is confirmed."""

    permission_classes = [IsStudent]

    def post(self, request):
        with transaction.atomic():
            membership = (TeamMember.objects.select_for_update()
                          .select_related('team').filter(student=request.user).first())
            if not membership:
                return Response({'detail': 'No invitation found.'},
                                status=status.HTTP_404_NOT_FOUND)
            if membership.accepted:
                return Response({'detail': 'Already accepted.'},
                                status=status.HTTP_400_BAD_REQUEST)

            membership.accepted = True
            membership.joined_at = timezone.now()
            membership.save()

            team = membership.team
            if team.members.filter(accepted=True).count() == TEAM_SIZE:
                team.status = Team.STATUS_CONFIRMED
                team.save()

        return Response(TeamSerializer(team).data)


class DeclineInvitationView(APIView):
    """An invited student declines: the pending team is dissolved."""
    permission_classes = [IsStudent]

    def post(self, request):
        membership = TeamMember.objects.select_related('team').filter(student=request.user).first()
        if not membership:

            return Response({'detail': 'No invitation found.'},
                            status=status.HTTP_404_NOT_FOUND)
        team = membership.team
        if team.status == Team.STATUS_CONFIRMED:
            return Response({'detail': 'A confirmed team cannot be dissolved.'},
                            status=status.HTTP_400_BAD_REQUEST)
        team.delete()
        return Response({'detail': 'Team dissolved.'})