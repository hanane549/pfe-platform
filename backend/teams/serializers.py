from rest_framework import serializers

from .models import Team, TeamMember


class MemberSerializer(serializers.ModelSerializer):
    email = serializers.EmailField(source='student.email', read_only=True)
    first_name = serializers.CharField(source='student.first_name', read_only=True)
    last_name = serializers.CharField(source='student.last_name', read_only=True)

    class Meta:
        model = TeamMember
        fields = ['id', 'email', 'first_name', 'last_name', 'accepted']


class TeamSerializer(serializers.ModelSerializer):
    members = MemberSerializer(many=True, read_only=True)

    class Meta:
        model = Team
        fields = ['id', 'status', 'created_by', 'created_at', 'members']