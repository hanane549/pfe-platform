from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView

from .views import (AdminPingView, ChangePasswordView, ImportUsersView,
                    LoginView, MeView, UserListView)

urlpatterns = [
    path('login/', LoginView.as_view(), name='login'),
    path('refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('me/', MeView.as_view(), name='me'),
    path('admin-ping/', AdminPingView.as_view(), name='admin_ping'),
    path('change-password/', ChangePasswordView.as_view(), name='change_password'),
    path('users/import/', ImportUsersView.as_view(), name='import_users'),
    path('users/', UserListView.as_view(), name='user_list'),
]