from django.utils import timezone
from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import IsAdmin, IsStudent, IsSupervisor

from .models import Theme
from .serializers import ThemeProposalSerializer, ThemeSerializer


class ProposeThemeView(generics.CreateAPIView):
    """Supervisor proposes a theme."""
    permission_classes = [IsSupervisor]
    serializer_class = ThemeProposalSerializer

    def perform_create(self, serializer):
        serializer.save(supervisor=self.request.user)


class MyThemesView(generics.ListAPIView):
    """Supervisor lists his own themes."""
    permission_classes = [IsSupervisor]
    serializer_class = ThemeSerializer

    def get_queryset(self):
        return Theme.objects.filter(supervisor=self.request.user)


class AdminThemeListView(generics.ListAPIView):
    """Admin lists all themes, optional ?status=proposed."""
    permission_classes = [IsAdmin]

    serializer_class = ThemeSerializer

    def get_queryset(self):
        qs = Theme.objects.select_related('supervisor')
        status_filter = self.request.query_params.get('status')
        if status_filter:
            qs = qs.filter(status=status_filter)
        return qs


class AdminThemeDetailView(generics.RetrieveUpdateAPIView):
    """Admin reads and edits a theme (title / description)."""
    permission_classes = [IsAdmin]
    serializer_class = ThemeSerializer
    queryset = Theme.objects.all()


class ValidateThemeView(APIView):
    permission_classes = [IsAdmin]

    def post(self, request, pk):
        theme = generics.get_object_or_404(Theme, pk=pk)
        if theme.status != Theme.STATUS_PROPOSED:
            return Response({'detail': 'Only proposed themes can be validated.'},
                            status=status.HTTP_400_BAD_REQUEST)
        theme.status = Theme.STATUS_VALIDATED
        theme.save()
        return Response(ThemeSerializer(theme).data)


class PublishThemeView(APIView):
    permission_classes = [IsAdmin]


    def post(self, request, pk):
        theme = generics.get_object_or_404(Theme, pk=pk)
        if theme.status not in (Theme.STATUS_PROPOSED, Theme.STATUS_VALIDATED):
            return Response({'detail': 'Only pending themes can be published.'},
                            status=status.HTTP_400_BAD_REQUEST)
        theme.status = Theme.STATUS_PUBLISHED
        theme.published_at = timezone.now()
        theme.save()
        return Response(ThemeSerializer(theme).data)


class PublishedThemesView(generics.ListAPIView):
    """Students (and admins) see only published themes."""
    permission_classes = [IsStudent | IsAdmin]
    serializer_class = ThemeSerializer

    def get_queryset(self):
        return Theme.objects.filter(status=Theme.STATUS_PUBLISHED).select_related('supervisor')


class RejectThemeView(APIView):
    permission_classes = [IsAdmin]

    def post(self, request, pk):
        theme = generics.get_object_or_404(Theme, pk=pk)
        if theme.status == Theme.STATUS_PUBLISHED:
            return Response({'detail': 'A published theme cannot be rejected.'},
                            status=status.HTTP_400_BAD_REQUEST)
        theme.status = Theme.STATUS_REJECTED
        theme.save()
        return Response(ThemeSerializer(theme).data)


class RequestChangesView(APIView):
    permission_classes = [IsAdmin]

    def post(self, request, pk):
        theme = generics.get_object_or_404(Theme, pk=pk)
        if theme.status == Theme.STATUS_PUBLISHED:
            return Response({'detail': 'A published theme cannot be changed.'},
                            status=status.HTTP_400_BAD_REQUEST)
        theme.status = Theme.STATUS_CHANGES
        theme.save()
        return Response(ThemeSerializer(theme).data)


class ResubmitThemeView(APIView):
    """Supervisor edits a theme after a change request and resubmits it."""
    permission_classes = [IsSupervisor]

    def post(self, request, pk):
        theme = generics.get_object_or_404(Theme, pk=pk, supervisor=request.user)
        if theme.status != Theme.STATUS_CHANGES:
            return Response({'detail': 'No change was requested.'},
                            status=status.HTTP_400_BAD_REQUEST)
        theme.title = request.data.get('title', theme.title)
        theme.description = request.data.get('description', theme.description)
        theme.domain = request.data.get('domain', theme.domain)
        theme.status = Theme.STATUS_PROPOSED
        theme.save()
        return Response(ThemeSerializer(theme).data)