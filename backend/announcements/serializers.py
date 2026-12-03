from rest_framework import serializers

from .models import Announcement


class AnnouncementSerializer(serializers.ModelSerializer):
    file_url = serializers.SerializerMethodField()

    class Meta:
        model = Announcement
        fields = ['id', 'title', 'content', 'target', 'file_url',
                  'file_name', 'created_at']

    def get_file_url(self, obj):
        return f'/api/announcements/{obj.pk}/file/' if obj.file else None