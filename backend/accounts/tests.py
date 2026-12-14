from django.contrib.auth import get_user_model
from django.test import TestCase
from rest_framework.test import APIClient
from rest_framework_simplejwt.tokens import RefreshToken

User = get_user_model()


class AccountRegistrationTests(TestCase):
    def setUp(self):
        self.client = APIClient()

    def test_public_registration_creates_passenger_without_privileges(self):
        response = self.client.post('/api/auth/register/', {
            'username': 'passenger-one',
            'password': 'Riverview!Ticket92',
            'role': 'PASSENGER',
            'is_staff': True,
            'is_superuser': True,
        }, format='json')

        self.assertEqual(response.status_code, 201)
        user = User.objects.get(username='passenger-one')
        self.assertTrue(user.check_password('Riverview!Ticket92'))
        self.assertEqual(user.role, 'PASSENGER')
        self.assertFalse(user.is_staff)
        self.assertFalse(user.is_superuser)

    def test_public_registration_cannot_create_driver_or_admin(self):
        for username, role in (('self-driver', 'DRIVER'), ('self-admin', 'ADMIN')):
            with self.subTest(role=role):
                response = self.client.post('/api/auth/register/', {
                    'username': username,
                    'password': 'Riverview!Ticket92',
                    'role': role,
                    'body_number': '099',
                    'terminal_id': 1,
                }, format='json')

                self.assertEqual(response.status_code, 400)
                self.assertFalse(User.objects.filter(username=username).exists())


class AccountAuthorizationTests(TestCase):
    def setUp(self):
        self.client = APIClient()

    def test_staff_passenger_cannot_access_admin_endpoint(self):
        passenger = User.objects.create_user(
            username='staff-passenger',
            password='Riverview!Ticket92',
            role='PASSENGER',
            is_staff=True,
        )
        self.client.force_authenticate(user=passenger)

        response = self.client.get('/api/admin/overview/')

        self.assertEqual(response.status_code, 403)

    def test_active_admin_role_can_access_admin_endpoint(self):
        administrator = User.objects.create_user(
            username='role-admin',
            password='Riverview!Ticket92',
            role='ADMIN',
            is_staff=True,
        )
        self.client.force_authenticate(user=administrator)

        response = self.client.get('/api/admin/overview/')

        self.assertEqual(response.status_code, 200)

    def test_logout_blacklists_refresh_token(self):
        user = User.objects.create_user(
            username='logout-admin',
            password='Riverview!Ticket92',
            role='ADMIN',
            is_staff=True,
        )
        refresh = RefreshToken.for_user(user)

        response = self.client.post(
            '/api/auth/logout/',
            {'refresh': str(refresh)},
            format='json',
            HTTP_AUTHORIZATION=f'Bearer {refresh.access_token}',
        )

        self.assertEqual(response.status_code, 200)
        reuse = self.client.post(
            '/api/auth/refresh/',
            {'refresh': str(refresh)},
            format='json',
        )
        self.assertEqual(reuse.status_code, 401)

    def test_driver_accounts_cannot_sign_in(self):
        User.objects.create_user(
            username='legacy-driver',
            password='Riverview!Ticket92',
            role='DRIVER',
        )

        response = self.client.post(
            '/api/auth/login/',
            {'username': 'legacy-driver', 'password': 'Riverview!Ticket92'},
            format='json',
        )

        self.assertEqual(response.status_code, 401)
