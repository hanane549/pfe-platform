from django.core.exceptions import ValidationError
from django.db.models import Q
from django.http import FileResponse
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.parsers import FormParser, MultiPartParser
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import IsAdmin
from chat.models import validate_file

from .models import Announcement
from .serializers import AnnouncementSerializer


def visible_to(user):
    if user.role == 'admin':
        return Announcement.objects.all()
    return Announcement.objects.filter(Q(target='all') | Q(target=user.role))


class AnnouncementListView(APIView):
    parser_classes = [MultiPartParser, FormParser]

    def get_permissions(self):
        return [IsAdmin()] if self.request.method == 'POST' else [IsAuthenticated()]

    def get(self, request):
        return Response(AnnouncementSerializer(visible_to(request.user), many=True).data)

    def post(self, request):
        title = request.data.get('title', '').strip()
        content = request.data.get('content', '').strip()
        target = request.data.get('target', 'all')
        file = request.FILES.get('file')
        if not title or not content:
            return Response({'detail': 'Title and content are required.'},
                            status=status.HTTP_400_BAD_REQUEST)
        if target not in ('all', 'student', 'supervisor'):
            return Response({'detail': 'Invalid target.'},
                            status=status.HTTP_400_BAD_REQUEST)
        if file:
            try:
                validate_file(file)
            except ValidationError as e:
                return Response({'detail': e.messages[0]},
                                status=status.HTTP_400_BAD_REQUEST)
        a = Announcement.objects.create(
            title=title, content=content, target=target, file=file,
            file_name=file.name if file else '', author=request.user)
        return Response(AnnouncementSerializer(a).data, status=status.HTTP_201_CREATED)


class AnnouncementFileView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, pk):
        a = get_object_or_404(visible_to(request.user), pk=pk)
        if not a.file:
            return Response({'detail': 'No file.'}, status=status.HTTP_404_NOT_FOUND)
        return FileResponse(a.file.open('rb'), as_attachment=True,
                            filename=a.file_name or a.file.name)