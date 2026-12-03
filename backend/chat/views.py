from django.http import FileResponse
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.parsers import FormParser, MultiPartParser
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from django.core.exceptions import ValidationError

from .models import Conversation, Message, validate_file
from .serializers import ConversationSerializer, MessageSerializer


def get_conversation_for(user, pk):
    conv = get_object_or_404(Conversation, pk=pk)
    if not conv.has_participant(user):
        # 404 so non-participants cannot even know it exists
        from django.http import Http404
        raise Http404
    return conv


class MyConversationsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        convs = [c for c in Conversation.objects.select_related(
            'assignment__theme__supervisor', 'assignment__team')
            if c.has_participant(request.user)]
        return Response(ConversationSerializer(convs, many=True).data)


class MessagesView(APIView):
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]

    def get(self, request, pk):
        conv = get_conversation_for(request.user, pk)
        return Response(MessageSerializer(conv.messages.all(), many=True).data)

    def post(self, request, pk):
        conv = get_conversation_for(request.user, pk)
        content = request.data.get('content', '').strip()
        file = request.FILES.get('file')
        if not content and not file:
            return Response({'detail': 'Message or file required.'},
                            status=status.HTTP_400_BAD_REQUEST)
        if file:
            try:
                validate_file(file)
            except ValidationError as e:
                return Response({'detail': e.messages[0]},
                                status=status.HTTP_400_BAD_REQUEST)
        msg = Message.objects.create(
            conversation=conv, sender=request.user, content=content,
            file=file, file_name=file.name if file else '')
        return Response(MessageSerializer(msg).data, status=status.HTTP_201_CREATED)


class DownloadFileView(APIView):
    """Files are served only to conversation participants."""
    permission_classes = [IsAuthenticated]

    def get(self, request, pk):
        msg = get_object_or_404(Message, pk=pk)
        get_conversation_for(request.user, msg.conversation_id)
        if not msg.file:
            return Response({'detail': 'No file.'}, status=status.HTTP_404_NOT_FOUND)
        return FileResponse(msg.file.open('rb'), as_attachment=True,
                            filename=msg.file_name or msg.file.name)