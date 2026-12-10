from rest_framework import serializers

from .models import MAX_THEMES_PER_SUPERVISOR, Theme


class ThemeSerializer(serializers.ModelSerializer):
    supervisor_email = serializers.EmailField(source='supervisor.email', read_only=True)
    supervisor_name = serializers.CharField(source='supervisor.full_name', read_only=True)
    assigned = serializers.SerializerMethodField()

    class Meta:
        model = Theme
        fields = [
            'id', 'title', 'description', 'domain', 'admin_comment',
            'supervisor', 'supervisor_email', 'supervisor_name',
            'status', 'assigned', 'created_at', 'published_at',
        ]
        read_only_fields = ['supervisor', 'status', 'admin_comment',
                            'created_at', 'published_at']

    def get_assigned(self, obj):
        return hasattr(obj, 'assignment')


class ThemeProposalSerializer(ThemeSerializer):
    def validate(self, attrs):
        supervisor = self.context['request'].user
        count = (Theme.objects.filter(supervisor=supervisor)
                 .exclude(status='rejected').count())
        if count >= MAX_THEMES_PER_SUPERVISOR:
            raise serializers.ValidationError('You cannot propose more than 3 themes.')
        return attrs