from django.urls import path

from .views import AnnouncementFileView, AnnouncementListView

urlpatterns = [
    path('', AnnouncementListView.as_view(), name='announcements'),
    path('<int:pk>/file/', AnnouncementFileView.as_view(), name='announcement_file'),
]