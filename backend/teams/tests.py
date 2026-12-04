from rest_framework.test import APITestCase

from accounts.testutils import make_user


class TeamRulesTest(APITestCase):
    def setUp(self):
        self.s = [make_user(f's{i}@univ.dz', 'student', 12 + i) for i in range(1, 5)]

    def create(self, creator, emails):
        self.client.force_authenticate(creator)
        return self.client.post('/api/teams/create/', {'emails': emails}, format='json')

    def test_team_needs_exactly_two_invites(self):
        r = self.create(self.s[0], ['s2@univ.dz'])
        self.assertEqual(r.status_code, 400)

    def test_team_confirmed_after_three_accept(self):
        r = self.create(self.s[0], ['s2@univ.dz', 's3@univ.dz'])
        self.assertEqual(r.status_code, 201)
        self.assertEqual(r.data['status'], 'pending')
        for s in (self.s[1], self.s[2]):
            self.client.force_authenticate(s)
            r = self.client.post('/api/teams/accept/')
        self.assertEqual(r.data['status'], 'confirmed')

    def test_student_in_one_team_only(self):
        self.create(self.s[0], ['s2@univ.dz', 's3@univ.dz'])
        r = self.create(self.s[3], ['s2@univ.dz', 's1@univ.dz'])
        self.assertEqual(r.status_code, 400)