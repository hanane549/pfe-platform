from rest_framework import serializers

from .models import Conversation, Message, validate_file


class MessageSerializer(serializers.ModelSerializer):
    sender_email = serializers.EmailField(source='sender.email', read_only=True)
    file_url = serializers.SerializerMethodField()
    sender_name = serializers.CharField(source='sender.full_name', read_only=True)

    class Meta:
        model = Message
        fields = ['id', 'sender', 'sender_email', 'content','sender_name',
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
         return [{'email': u.email, 'name': u.full_name} for u in obj.participants()]