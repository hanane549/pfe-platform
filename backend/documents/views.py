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

from .models import Document
from .serializers import DocumentSerializer


def visible_to(user):
    if user.role == 'admin':
        return Document.objects.all()
    return Document.objects.filter(Q(target='all') | Q(target=user.role))


class DocumentListView(APIView):
    parser_classes = [MultiPartParser, FormParser]

    def get_permissions(self):
        return [IsAdmin()] if self.request.method == 'POST' else [IsAuthenticated()]

    def get(self, request):
        return Response(DocumentSerializer(visible_to(request.user), many=True).data)

    def post(self, request):
        title = request.data.get('title', '').strip()
        description = request.data.get('description', '').strip()
        target = request.data.get('target', 'all')
        file = request.FILES.get('file')
        if not title or not file:
            return Response({'detail': 'Title and file are required.'},
                            status=status.HTTP_400_BAD_REQUEST)
        if target not in ('all', 'student', 'supervisor'):
            return Response({'detail': 'Invalid target.'},
                            status=status.HTTP_400_BAD_REQUEST)
        try:
            validate_file(file)
        except ValidationError as e:
            return Response({'detail': e.messages[0]},
                            status=status.HTTP_400_BAD_REQUEST)
        doc = Document.objects.create(
            title=title, description=description, target=target,
            file=file, file_name=file.name, uploaded_by=request.user)
        return Response(DocumentSerializer(doc).data, status=status.HTTP_201_CREATED)


class DocumentDetailView(APIView):
    """Admin deletes a document."""
    permission_classes = [IsAdmin]

    def delete(self, request, pk):
        doc = get_object_or_404(Document, pk=pk)
        doc.file.delete(save=False)
        doc.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class DocumentDownloadView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, pk):
        doc = get_object_or_404(visible_to(request.user), pk=pk)
        return FileResponse(doc.file.open('rb'), as_attachment=True,
                            filename=doc.file_name or doc.file.name)