from django.contrib import admin
from django.urls import include, path

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/auth/', include('accounts.urls')),
    path('api/themes/', include('themes.urls')),
    path('api/teams/', include('teams.urls')),
    path('api/assignments/', include('assignments.urls')),
    path('api/chat/', include('chat.urls')),
    path('api/announcements/', include('announcements.urls')),
    path('api/documents/', include('documents.urls')),

]