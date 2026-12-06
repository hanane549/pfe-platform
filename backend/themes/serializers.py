from rest_framework import serializers

from .models import MAX_THEMES_PER_SUPERVISOR, Theme


class ThemeSerializer(serializers.ModelSerializer):
    supervisor_email = serializers.EmailField(source='supervisor.email', read_only=True)
    assigned = serializers.SerializerMethodField()

    def get_assigned(self, obj):
        return hasattr(obj, 'assignment')
    supervisor_name = serializers.CharField(source='supervisor.full_name', read_only=True)

    class Meta:
        model = Theme
        fields = [
            'id', 'title', 'description', 'assigned',
            'supervisor', 'supervisor_email', 'supervisor_name',
            'status', 'created_at', 'published_at', 'domain',
        ]
        read_only_fields = ['supervisor', 'status', 'created_at', 'published_at']


class ThemeProposalSerializer(ThemeSerializer):
    def validate(self, attrs):
        supervisor = self.context['request'].user
        if Theme.objects.filter(supervisor=supervisor).exclude(status='rejected').count() >= MAX_THEMES_PER_SUPERVISOR:
            raise serializers.ValidationError(
                'You cannot propose more than 3 themes.'
            )
        return attrs