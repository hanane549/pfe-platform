from rest_framework import serializers

from .models import Team, TeamMember


class MemberSerializer(serializers.ModelSerializer):
    email = serializers.EmailField(source='student.email', read_only=True)
    first_name = serializers.CharField(source='student.first_name', read_only=True)
    last_name = serializers.CharField(source='student.last_name', read_only=True)
    is_leader = serializers.SerializerMethodField()

    class Meta:
        model = TeamMember
        fields = ['id', 'email', 'first_name', 'last_name', 'accepted', 'is_leader']

    def get_is_leader(self, obj):
        return obj.team.created_by_id == obj.student_id


class TeamSerializer(serializers.ModelSerializer):
    members = MemberSerializer(many=True, read_only=True)

    class Meta:
        model = Team
        fields = ['id', 'status', 'created_by', 'created_at', 'members']