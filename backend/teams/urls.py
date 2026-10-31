from django.urls import path

from .views import AcceptInvitationView, CreateTeamView, DeclineInvitationView, MyTeamView

urlpatterns = [
    path('create/', CreateTeamView.as_view(), name='team_create'),
    path('mine/', MyTeamView.as_view(), name='team_mine'),
    path('accept/', AcceptInvitationView.as_view(), name='team_accept'),
    path('decline/', DeclineInvitationView.as_view(), name='team_decline'),
]