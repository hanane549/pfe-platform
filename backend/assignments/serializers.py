from rest_framework import serializers

from .models import ChoicePeriod, Preference


class ChoicePeriodSerializer(serializers.ModelSerializer):
    ends_at = serializers.DateTimeField(read_only=True)
    is_open = serializers.BooleanField(read_only=True)

    class Meta:
        model = ChoicePeriod
        fields = ['id', 'started_at', 'ends_at', 'is_open']
        read_only_fields = ['started_at']


class PreferenceSerializer(serializers.ModelSerializer):
    theme_title = serializers.CharField(source='theme.title', read_only=True)

    class Meta:
        model = Preference
        fields = ['rank', 'theme', 'theme_title', 'submitted_at']