import csv
import io
import secrets
import string

from django.core.validators import validate_email
from django.core.exceptions import ValidationError
from openpyxl import load_workbook

from .models import User

REQUIRED_COLUMNS = ['email', 'first_name', 'last_name', 'role', 'average']
VALID_ROLES = {User.ROLE_STUDENT, User.ROLE_SUPERVISOR, User.ROLE_ADMIN}


def generate_password(length=10):
    alphabet = string.ascii_letters + string.digits
    return ''.join(secrets.choice(alphabet) for _ in range(length))


def read_rows(uploaded_file):
    name = uploaded_file.name.lower()
    if name.endswith('.csv'):
        text = uploaded_file.read().decode('utf-8-sig')
        reader = csv.DictReader(io.StringIO(text))
        return [
            {k.strip().lower(): (v or '').strip() for k, v in row.items() if k}
            for row in reader
        ]
    if name.endswith('.xlsx'):
        sheet = load_workbook(uploaded_file, read_only=True).active
        rows = list(sheet.iter_rows(values_only=True))
        if not rows:
            return []
        header = [str(h).strip().lower() if h else '' for h in rows[0]]
        result = []
        for r in rows[1:]:
            result.append({
                header[i]: ('' if v is None else str(v).strip())
                for i, v in enumerate(r) if i < len(header)
            })
        return result
    raise ValueError('Unsupported file type. Use .csv or .xlsx')


def import_users(uploaded_file):
    rows = read_rows(uploaded_file)
    created, errors = [], []

    if rows and not set(REQUIRED_COLUMNS).issubset(rows[0].keys()):
        missing = sorted(set(REQUIRED_COLUMNS) - set(rows[0].keys()))
        raise ValueError(f'Missing columns: {", ".join(missing)}')

    for line, row in enumerate(rows, start=2):
        email = row.get('email', '').lower()
        role = row.get('role', '').lower()
        average = row.get('average', '').replace(',', '.')

        try:
            validate_email(email)
        except ValidationError:
            errors.append({'line': line, 'email': email, 'error': 'Invalid email'})
            continue
        if role not in VALID_ROLES:
            errors.append({'line': line, 'email': email, 'error': 'Invalid role'})
            continue
        if User.objects.filter(email=email).exists():
            errors.append({'line': line, 'email': email, 'error': 'Email already exists'})
            continue

        avg_value = None
        if role == User.ROLE_STUDENT:
            try:
                avg_value = float(average)
            except ValueError:
                errors.append({'line': line, 'email': email, 'error': 'Average required for students'})
                continue
            if not 0 <= avg_value <= 20:
                errors.append({'line': line, 'email': email, 'error': 'Average must be between 0 and 20'})
                continue

        password = generate_password()
        User.objects.create_user(
            email=email,
            password=password,
            first_name=row.get('first_name', ''),
            last_name=row.get('last_name', ''),
            role=role,
            average=avg_value,
            must_change_password=True,
        )
        created.append({'line': line, 'email': email, 'temporary_password': password})

    return {'created': created, 'errors': errors}