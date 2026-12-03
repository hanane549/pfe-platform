from django.urls import path

from .views import DocumentDetailView, DocumentDownloadView, DocumentListView

urlpatterns = [
    path('', DocumentListView.as_view(), name='documents'),
    path('<int:pk>/', DocumentDetailView.as_view(), name='document_detail'),
    path('<int:pk>/download/', DocumentDownloadView.as_view(), name='document_download'),
]