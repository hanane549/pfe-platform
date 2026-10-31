from rest_framework import status
from rest_framework.parsers import MultiPartParser
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.views import TokenObtainPairView

from .importer import import_users
from .permissions import IsAdmin
from .serializers import LoginSerializer, UserSerializer

class LoginView(TokenObtainPairView):
    serializer_class = LoginSerializer


class MeView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response(UserSerializer(request.user).data)


class AdminPingView(APIView):
    permission_classes = [IsAdmin]

    def get(self, request):
        return Response({'detail': 'You are an admin.'})


class ImportUsersView(APIView):
    permission_classes = [IsAdmin]
    parser_classes = [MultiPartParser]

    def post(self, request):
        file = request.FILES.get('file')
        if not file:
            return Response({'detail': 'File is required.'}, status=status.HTTP_400_BAD_REQUEST)
        try:
            report = import_users(file)
        except ValueError as exc:
            return Response({'detail': str(exc)}, status=status.HTTP_400_BAD_REQUEST)
        return Response(report, status=status.HTTP_201_CREATED)


class ChangePasswordView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        new_password = request.data.get('new_password', '')
        if len(new_password) < 8:
            return Response(
                {'detail': 'Password must contain at least 8 characters.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        user = request.user
        user.set_password(new_password)
        user.must_change_password = False
        user.save()
        return Response({'detail': 'Password changed.'})