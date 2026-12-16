from decimal import Decimal, InvalidOperation

from django.core.exceptions import ValidationError
from django.core.validators import validate_email
from rest_framework import status
from rest_framework.parsers import MultiPartParser
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.views import TokenObtainPairView

from .importer import import_users
from .models import User
from .permissions import IsAdmin
from .serializers import LoginSerializer, UserSerializer


def _parse_average(value):
    if value in (None, ''):
        return None, None
    try:
        v = Decimal(str(value).replace(',', '.'))
    except InvalidOperation:
        return None, 'La note doit etre un nombre.'
    if v < 0 or v > 20:
        return None, 'La note doit etre comprise entre 0 et 20.'
    return v, None


def _check_password(pwd):
    if len(pwd or '') < 8:
        return 'Le mot de passe doit contenir au moins 8 caracteres.'
    return None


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
            return Response({'detail': 'Password must contain at least 8 characters.'},
                            status=status.HTTP_400_BAD_REQUEST)
        user = request.user
        user.set_password(new_password)
        user.must_change_password = False
        user.save()
        return Response({'detail': 'Password changed.'})


class UserListView(APIView):
    permission_classes = [IsAdmin]

    def get(self, request):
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


class UserCreateView(APIView):
    permission_classes = [IsAdmin]

    def post(self, request):
        email = request.data.get('email', '').strip().lower()
        role = request.data.get('role', 'student')
        password = request.data.get('password', '')
        try:
            validate_email(email)
        except ValidationError:
            return Response({'detail': 'Adresse e-mail invalide.'}, status=status.HTTP_400_BAD_REQUEST)
        if role not in ('student', 'supervisor', 'admin'):
            return Response({'detail': 'Role invalide.'}, status=status.HTTP_400_BAD_REQUEST)
        if User.objects.filter(email__iexact=email).exists():
            return Response({'detail': 'Cet e-mail existe deja.'}, status=status.HTTP_409_CONFLICT)
        err = _check_password(password)
        if err:
            return Response({'detail': err}, status=status.HTTP_400_BAD_REQUEST)
        avg = None
        if role == 'student':
            avg, err = _parse_average(request.data.get('average'))
            if err:
                return Response({'detail': err}, status=status.HTTP_400_BAD_REQUEST)
        name = request.data.get('full_name', '').strip().split(' ', 1)
        u = User.objects.create_user(
            email=email, password=password, role=role,
            first_name=name[0], last_name=name[1] if len(name) > 1 else '',
            average=avg, must_change_password=False)
        return Response(UserSerializer(u).data, status=status.HTTP_201_CREATED)


class UserDetailView(APIView):
    permission_classes = [IsAdmin]

    def patch(self, request, pk):
        u = User.objects.filter(pk=pk).first()
        if not u:
            return Response({'detail': 'Introuvable.'}, status=status.HTTP_404_NOT_FOUND)
        data = request.data
        if 'email' in data:
            email = data['email'].strip().lower()
            try:
                validate_email(email)
            except ValidationError:
                return Response({'detail': 'Adresse e-mail invalide.'}, status=status.HTTP_400_BAD_REQUEST)
            if User.objects.filter(email__iexact=email).exclude(pk=pk).exists():
                return Response({'detail': 'Cet e-mail existe deja.'}, status=status.HTTP_409_CONFLICT)
            u.email = email
        if 'full_name' in data:
            parts = data['full_name'].strip().split(' ', 1)
            u.first_name = parts[0]
            u.last_name = parts[1] if len(parts) > 1 else ''
        if 'role' in data:
            if data['role'] not in ('student', 'supervisor', 'admin'):
                return Response({'detail': 'Role invalide.'}, status=status.HTTP_400_BAD_REQUEST)
            u.role = data['role']
        if 'average' in data:
            avg, err = _parse_average(data['average'])
            if err:
                return Response({'detail': err}, status=status.HTTP_400_BAD_REQUEST)
            u.average = avg
        if data.get('password'):
            err = _check_password(data['password'])
            if err:
                return Response({'detail': err}, status=status.HTTP_400_BAD_REQUEST)
            u.set_password(data['password'])
            u.must_change_password = False
        if 'is_active' in data:
            u.is_active = bool(data['is_active'])
        u.save()
        return Response(UserSerializer(u).data)