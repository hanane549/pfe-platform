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

class UserListView(APIView):
    """Admin: list users, optional ?role=student."""
    permission_classes = [IsAdmin]

    def get(self, request):
        from .models import User
        qs = User.objects.all().order_by('email')
        role = request.query_params.get('role')
        if role:
            qs = qs.filter(role=role)
        return Response([
            {**UserSerializer(u).data,
             'average': float(u.average) if u.average is not None else None,
             'is_active': u.is_active}
            for u in qs
        ])

class UserDetailView(APIView):
    """Admin: create, update, toggle one account."""
    permission_classes = [IsAdmin]

    def patch(self, request, pk):
        from .models import User
        u = User.objects.filter(pk=pk).first()
        if not u:
            return Response({'detail': 'Not found.'}, status=status.HTTP_404_NOT_FOUND)
        for f in ('first_name', 'last_name', 'role'):
            if f in request.data:
                setattr(u, f, request.data[f])
        if 'average' in request.data:
            u.average = request.data['average'] or None
        if 'is_active' in request.data:
            u.is_active = bool(request.data['is_active'])
        u.save()
        return Response(UserSerializer(u).data)


class UserCreateView(APIView):
    permission_classes = [IsAdmin]

    def post(self, request):
        from .importer import generate_password
        from .models import User
        email = request.data.get('email', '').strip().lower()
        role = request.data.get('role', 'student')
        if not email or role not in ('student', 'supervisor', 'admin'):
            return Response({'detail': 'Invalid email or role.'}, status=status.HTTP_400_BAD_REQUEST)
        if User.objects.filter(email=email).exists():
            return Response({'detail': 'Email already exists.'}, status=status.HTTP_409_CONFLICT)
        name = request.data.get('full_name', '').strip().split(' ', 1)
        pwd = generate_password()
        u = User.objects.create_user(
            email=email, password=pwd, role=role,
            first_name=name[0], last_name=name[1] if len(name) > 1 else '',
            average=request.data.get('average') or None, must_change_password=True)
        return Response({**UserSerializer(u).data, 'temporary_password': pwd},
                        status=status.HTTP_201_CREATED)    