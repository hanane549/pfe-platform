from django.urls import path

from .views import CurrentPeriodView, StartPeriodView, SubmitPreferencesView

urlpatterns = [
    path('period/start/', StartPeriodView.as_view(), name='period_start'),
    path('period/current/', CurrentPeriodView.as_view(), name='period_current'),
    path('preferences/', SubmitPreferencesView.as_view(), name='preferences'),
]