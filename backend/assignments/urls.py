from django.urls import path

from .views import (AssignView, ClosePeriodView, CurrentPeriodView,
                    MyAssignmentView, OverviewView, RequestsView,
                    StartPeriodView, StatsView, SubmitPreferencesView,
                    SupervisorTeamsView, UnassignedView)

urlpatterns = [
    path('period/start/', StartPeriodView.as_view(), name='period_start'),
    path('period/current/', CurrentPeriodView.as_view(), name='period_current'),
    path('close/', ClosePeriodView.as_view(), name='period_close'),
    path('stats/', StatsView.as_view(), name='stats'),
    path('preferences/', SubmitPreferencesView.as_view(), name='preferences'),
    path('requests/', RequestsView.as_view(), name='assign_requests'),
    path('assign/', AssignView.as_view(), name='assign'),
    path('mine/', MyAssignmentView.as_view(), name='assign_mine'),
    path('unassigned/', UnassignedView.as_view(), name='assign_unassigned'),
    path('overview/', OverviewView.as_view(), name='assign_overview'),
    path('my-teams/', SupervisorTeamsView.as_view(), name='assign_my_teams'),
]