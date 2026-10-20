from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    ROLE_STUDENT = 'student'
    ROLE_SUPERVISOR = 'supervisor'
    ROLE_ADMIN = 'admin'

    ROLES = [
        (ROLE_STUDENT, 'Etudiant'),
        (ROLE_SUPERVISOR, 'Encadrant'),
        (ROLE_ADMIN, 'Administrateur'),
    ]

    role = models.CharField(max_length=20, choices=ROLES, default=ROLE_STUDENT)
    must_change_password = models.BooleanField(default=True)

    def __str__(self):
        return f"{self.username} ({self.role})"