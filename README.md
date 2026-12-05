# Plateforme de gestion des projets de fin d'etudes

Django REST Framework (backend) + React (frontend, a venir).

## Installation (backend)

    cd backend
    python -m venv venv
    venv\Scripts\Activate.ps1
    pip install django>=5.2,<5.3 
    pip install -r requirements.txt
    djangorestframework djangorestframework-simplejwt django-cors-headers pymysql openpyxl cryptography
    copy .env.example .env
    python manage.py migrate
    python manage.py createsuperuser
    python manage.py runserver

## Tests

    python manage.py test

## Roles

- admin: import des comptes (CSV/XLSX), publication des themes, ouverture de la periode de choix (72 h), affectations, annonces, documents
- supervisor: propose jusqu'a 3 themes, consulte ses equipes, messagerie
- student: cree une equipe de 3, classe 3 themes, consulte son affectation, messagerie

## Securite

Les mots de passe temporaires sont affiches a l'import (usage developpement).
En production, ils seraient envoyes par e-mail et le changement est impose au premier acces.