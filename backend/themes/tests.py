from rest_framework.test import APITestCase

from accounts.models import User
from accounts.testutils import make_user
from themes.models import Theme


class ThemeRulesTest(APITestCase):
    def setUp(self):
        self.prof = make_user('p@univ.dz', 'supervisor')
        self.student = make_user('s@univ.dz', 'student', 14)

    def test_supervisor_limited_to_3_themes(self):
        self.client.force_authenticate(self.prof)
        for i in range(3):
            r = self.client.post('/api/themes/propose/', {'title': f'T{i}', 'description': 'd'})
            self.assertEqual(r.status_code, 201)
        r = self.client.post('/api/themes/propose/', {'title': 'T4', 'description': 'd'})
        self.assertEqual(r.status_code, 400)

    def test_student_cannot_propose(self):
        self.client.force_authenticate(self.student)
        r = self.client.post('/api/themes/propose/', {'title': 'X', 'description': 'Y'})
        self.assertEqual(r.status_code, 403)

    def test_student_sees_only_published(self):
        Theme.objects.create(title='A', description='d', supervisor=self.prof, status='proposed')
        Theme.objects.create(title='B', description='d', supervisor=self.prof, status='published')
        self.client.force_authenticate(self.student)
        r = self.client.get('/api/themes/published/')
        self.assertEqual(len(r.data), 1)