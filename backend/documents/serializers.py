from rest_framework import serializers

from .models import Document


class DocumentSerializer(serializers.ModelSerializer):
    file_url = serializers.SerializerMethodField()

    class Meta:
        model = Document
        fields = ['id', 'title', 'description', 'target', 'file_url',
                  'file_name', 'created_at']

    def get_file_url(self, obj):
        return f'/api/documents/{obj.pk}/download/'