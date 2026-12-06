from django.contrib.auth.base_user import BaseUserManager
from django.contrib.auth.models import AbstractUser
from django.db import models


class UserManager(BaseUserManager):
    use_in_migrations = True

    def create_user(self, email, password=None, **extra):
        if not email:
            raise ValueError('Email is required')
        email = self.normalize_email(email)
        user = self.model(email=email, **extra)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, **extra):
        extra.setdefault('is_staff', True)
        extra.setdefault('is_superuser', True)
        extra.setdefault('role', 'admin')
        extra.setdefault('must_change_password', False)
        return self.create_user(email, password, **extra)


class User(AbstractUser):
    ROLE_STUDENT = 'student'
    ROLE_SUPERVISOR = 'supervisor'
    ROLE_ADMIN = 'admin'

    ROLES = [
        (ROLE_STUDENT, 'Etudiant'),

        (ROLE_SUPERVISOR, 'Encadrant'),
        (ROLE_ADMIN, 'Administrateur'),
    ]

    username = None
    email = models.EmailField(unique=True)
    role = models.CharField(max_length=20, choices=ROLES, default=ROLE_STUDENT)
    must_change_password = models.BooleanField(default=True)
    average = models.DecimalField(
        max_digits=5, decimal_places=2, null=True, blank=True
    )

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = []

    objects = UserManager()

    def __str__(self):
        return f"{self.email} ({self.role})" 
        
    @property
    def full_name(self):
        return f"{self.first_name} {self.last_name}".strip() or self.email