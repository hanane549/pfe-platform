from rest_framework.test import APITestCase

from accounts.testutils import (ended_period, make_confirmed_team,
                                make_published_theme, make_user, open_period)
from assignments.models import Assignment
from assignments.processing import ensure_processed


class AssignmentRulesTest(APITestCase):
    def setUp(self):
        self.admin = make_user('a@univ.dz', 'admin')
        self.prof = make_user('p@univ.dz', 'supervisor')
        a = [make_user(f'a{i}@univ.dz', 'student', v)
             for i, v in enumerate((15.1, 14.5, 10), 1)]
        b = [make_user(f'b{i}@univ.dz', 'student', v)
             for i, v in enumerate((15.1, 14.0, 10), 1)]
        self.team_a = make_confirmed_team(a)
        self.team_b = make_confirmed_team(b)
        self.members_a, self.members_b = a, b
        self.t = [make_published_theme(self.prof, f'T{i}') for i in (1, 2, 3)]

    def rank(self, student):
        self.client.force_authenticate(student)
        return self.client.post(
            '/api/assignments/preferences/',
            {'themes': [t.id for t in self.t]}, format='json')

    def test_ranking_refused_when_period_closed(self):
        r = self.rank(self.members_a[0])
        self.assertEqual(r.status_code, 400)

    def test_ranking_refused_after_72h(self):
        ended_period()
        r = self.rank(self.members_a[0])
        self.assertEqual(r.status_code, 400)

    def test_ranking_accepted_when_open(self):
        open_period()
        r = self.rank(self.members_a[0])
        self.assertEqual(r.status_code, 201)

    def test_duplicate_themes_refused(self):
        open_period()
        self.client.force_authenticate(self.members_a[0])
        ids = [self.t[0].id, self.t[0].id, self.t[1].id]
        r = self.client.post('/api/assignments/preferences/',
                             {'themes': ids}, format='json')
        self.assertEqual(r.status_code, 400)

    def test_no_double_assignment(self):
        self.client.force_authenticate(self.admin)
        ok = self.client.post('/api/assignments/assign/',
                              {'team': self.team_a.id, 'theme': self.t[0].id}, format='json')
        self.assertEqual(ok.status_code, 201)
        dup = self.client.post('/api/assignments/assign/',
                               {'team': self.team_b.id, 'theme': self.t[0].id}, format='json')
        self.assertEqual(dup.status_code, 409)
        second = self.client.post('/api/assignments/assign/',
                                  {'team': self.team_a.id, 'theme': self.t[1].id}, format='json')
        self.assertEqual(second.status_code, 409)

    def test_automatic_assignment_priority(self):
        open_period()
        self.rank(self.members_a[0])
        self.rank(self.members_b[0])
        from assignments.models import ChoicePeriod
        from datetime import timedelta
        from django.utils import timezone
        p = ChoicePeriod.objects.get()
        p.started_at = timezone.now() - timedelta(days=4)
        p.save()
        ensure_processed()
        self.assertEqual(Assignment.objects.get(team=self.team_a).theme, self.t[0])
        self.assertEqual(Assignment.objects.get(team=self.team_b).theme, self.t[1])