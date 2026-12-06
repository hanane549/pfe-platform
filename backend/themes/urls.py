from django.urls import path

from .views import (
    AdminThemeDetailView, AdminThemeListView, MyThemesView,
    ProposeThemeView, PublishedThemesView, PublishThemeView, ValidateThemeView,
    RejectThemeView, RequestChangesView, ResubmitThemeView,
)

urlpatterns = [
    path('propose/', ProposeThemeView.as_view(), name='theme_propose'),
    path('mine/', MyThemesView.as_view(), name='theme_mine'),
    path('published/', PublishedThemesView.as_view(), name='theme_published'),
    path('admin/', AdminThemeListView.as_view(), name='theme_admin_list'),
    path('admin/<int:pk>/', AdminThemeDetailView.as_view(), name='theme_admin_detail'),
    path('admin/<int:pk>/validate/', ValidateThemeView.as_view(), name='theme_validate'),
    path('admin/<int:pk>/publish/', PublishThemeView.as_view(), name='theme_publish'),
    path('admin/<int:pk>/reject/', RejectThemeView.as_view(), name='theme_reject'),
    path('admin/<int:pk>/changes/', RequestChangesView.as_view(), name='theme_changes'),
    path('<int:pk>/resubmit/', ResubmitThemeView.as_view(), name='theme_resubmit'),
]