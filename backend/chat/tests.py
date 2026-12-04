from rest_framework.test import APITestCase

from accounts.testutils import (make_confirmed_team, make_published_theme,
                                make_user)
from assignments.models import Assignment
from chat.models import Conversation


class ChatRulesTest(APITestCase):
    def setUp(self):
        self.prof = make_user('p@univ.dz', 'supervisor')
        self.students = [make_user(f's{i}@univ.dz', 'student', 14) for i in range(1, 4)]
        self.outsider = make_user('x@univ.dz', 'student', 14)
        team = make_confirmed_team(self.students)
        theme = make_published_theme(self.prof, 'T1')
        self.assignment = Assignment.objects.create(team=team, theme=theme)

    def test_conversation_created_on_assignment(self):
        self.assertTrue(Conversation.objects.filter(assignment=self.assignment).exists())

    def test_participants_are_four(self):
        conv = Conversation.objects.get()
        self.assertEqual(len(conv.participants()), 4)

    def test_outsider_cannot_read(self):
        conv = Conversation.objects.get()
        self.client.force_authenticate(self.outsider)
        r = self.client.get(f'/api/chat/{conv.id}/messages/')
        self.assertEqual(r.status_code, 404)

    def test_member_can_post_and_supervisor_reads(self):
        conv = Conversation.objects.get()
        self.client.force_authenticate(self.students[0])
        r = self.client.post(f'/api/chat/{conv.id}/messages/', {'content': 'Bonjour'})
        self.assertEqual(r.status_code, 201)
        self.client.force_authenticate(self.prof)
        r = self.client.get(f'/api/chat/{conv.id}/messages/')
        self.assertEqual(len(r.data), 1)