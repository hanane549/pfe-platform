from rest_framework import serializers

from .models import Conversation, Message, validate_file


class MessageSerializer(serializers.ModelSerializer):
    sender_email = serializers.EmailField(source='sender.email', read_only=True)
    file_url = serializers.SerializerMethodField()

    class Meta:
        model = Message
        fields = ['id', 'sender', 'sender_email', 'content',
                  'file_url', 'file_name', 'created_at']

    def get_file_url(self, obj):
        if not obj.file:
            return None
        return f'/api/chat/files/{obj.pk}/'


class ConversationSerializer(serializers.ModelSerializer):
    theme = serializers.CharField(source='assignment.theme.title', read_only=True)
    participants = serializers.SerializerMethodField()

    class Meta:
        model = Conversation
        fields = ['id', 'theme', 'participants', 'created_at']

    def get_participants(self, obj):
        return [u.email for u in obj.participants()]