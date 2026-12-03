from django.urls import path

from .views import DownloadFileView, MessagesView, MyConversationsView

urlpatterns = [
    path('mine/', MyConversationsView.as_view(), name='chat_mine'),
    path('<int:pk>/messages/', MessagesView.as_view(), name='chat_messages'),
    path('files/<int:pk>/', DownloadFileView.as_view(), name='chat_file'),
]