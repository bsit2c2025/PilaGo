from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from django.test import TestCase
from drivers.models import DriverProfile, DriverStatus
from terminals.models import Terminal
from trips.models import TripDispatch, TripType

User = get_user_model()


class RemovedDriverAccountEndpointsTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.terminal = Terminal.objects.create(
            name='Central Terminal',
            code='central-terminal',
            address='Main Road',
        )
        self.driver_user = User.objects.create_user(
            username='driver',
            password='driver-pass',
            role='DRIVER',
        )
        self.driver = DriverProfile.objects.create(
            driver_name='Test Driver',
            terminal=self.terminal,
            license_number='LIC-001',
            body_number='042',
            plate_number='ABC-1234',
            status=DriverStatus.OFFLINE,
        )

    def test_driver_self_service_endpoints_are_removed(self):
        self.client.force_authenticate(user=self.driver_user)
        for method, path in (
            (self.client.get, '/api/driver/profile/'),
            (self.client.post, '/api/driver/check-in/'),
            (self.client.patch, '/api/driver/status/'),
        ):
            with self.subTest(path=path):
                self.assertEqual(method(path).status_code, 404)


class AdminDriverProfileTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.terminal = Terminal.objects.create(
            name='Account Terminal',
            code='account-terminal',
            address='Main Road',
        )

    def test_only_admins_can_create_driver_profiles(self):
        payload = {
            'driver_name': 'Dina Driver',
            'body_number': '052',
            'plate_number': 'DEF-2052',
            'terminal_id': self.terminal.id,
        }

        self.assertIn(self.client.post('/api/fleet/', payload, format='json').status_code, (401, 403))

        passenger = User.objects.create_user(username='ordinary-user', password='User!Password92')
        self.client.force_authenticate(user=passenger)
        self.assertEqual(self.client.post('/api/fleet/', payload, format='json').status_code, 403)
        self.assertFalse(DriverProfile.objects.filter(body_number='052').exists())

    def test_admin_creates_driver_profile_without_creating_an_account(self):
        administrator = User.objects.create_user(
            username='fleet-admin',
            password='Admin!Password92',
            role='ADMIN',
            is_staff=True,
        )
        self.client.force_authenticate(user=administrator)
        response = self.client.post('/api/fleet/', {
            'driver_name': 'Dina Driver',
            'body_number': '052',
            'plate_number': 'DEF-2052',
            'license_number': 'LIC-052',
            'terminal_id': self.terminal.id,
        }, format='json')

        self.assertEqual(response.status_code, 201)
        driver = DriverProfile.objects.get(body_number='052')
        self.assertEqual(driver.driver_name, 'Dina Driver')
        self.assertEqual(driver.terminal, self.terminal)
        self.assertEqual(driver.status, DriverStatus.OFFLINE)
        self.assertFalse(User.objects.filter(role='DRIVER').exists())

    def test_admin_can_edit_and_delete_profile_without_trip_history(self):
        administrator = User.objects.create_user(
            username='fleet-admin',
            password='Admin!Password92',
            role='ADMIN',
            is_staff=True,
        )
        self.client.force_authenticate(user=administrator)
        driver = DriverProfile.objects.create(
            driver_name='Old Name',
            terminal=self.terminal,
            license_number='LIC-053',
            body_number='053',
            plate_number='DEF-2053',
        )

        updated = self.client.patch(
            f'/api/fleet/{driver.id}/',
            {'driver_name': 'New Name', 'body_number': '054'},
            format='json',
        )
        self.assertEqual(updated.status_code, 200)
        driver.refresh_from_db()
        self.assertEqual(driver.driver_name, 'New Name')
        self.assertEqual(driver.body_number, '054')

        deleted = self.client.delete(f'/api/fleet/{driver.id}/')
        self.assertEqual(deleted.status_code, 204)
        self.assertFalse(DriverProfile.objects.filter(pk=driver.id).exists())

    def test_admin_can_check_in_assigned_profile(self):
        administrator = User.objects.create_user(
            username='fleet-admin',
            password='Admin!Password92',
            role='ADMIN',
            is_staff=True,
        )
        driver = DriverProfile.objects.create(
            driver_name='Queued Driver',
            terminal=self.terminal,
            license_number='LIC-056',
            body_number='056',
            plate_number='DEF-2056',
        )
        self.client.force_authenticate(user=administrator)

        response = self.client.patch(
            '/api/fleet/',
            {'ids': [driver.id], 'action': 'checkin'},
            format='json',
        )

        self.assertEqual(response.status_code, 200)
        driver.refresh_from_db()
        self.assertEqual(driver.status, DriverStatus.QUEUED)
        self.assertIsNotNone(driver.queue_entered_at)

    def test_admin_gets_error_when_checking_in_unassigned_profile(self):
        administrator = User.objects.create_user(
            username='fleet-admin',
            password='Admin!Password92',
            role='ADMIN',
            is_staff=True,
        )
        driver = DriverProfile.objects.create(
            driver_name='Unassigned Driver',
            license_number='LIC-057',
            body_number='057',
            plate_number='DEF-2057',
        )
        self.client.force_authenticate(user=administrator)

        response = self.client.patch(
            '/api/fleet/',
            {'ids': [driver.id], 'action': 'checkin'},
            format='json',
        )

        self.assertEqual(response.status_code, 409)
        self.assertIn('unassigned', response.data['error'])
        driver.refresh_from_db()
        self.assertEqual(driver.status, DriverStatus.OFFLINE)

    def test_admin_cannot_delete_profile_with_trip_history(self):
        from trips.models import TripDispatch, TripType

        administrator = User.objects.create_user(
            username='fleet-admin',
            password='Admin!Password92',
            role='ADMIN',
            is_staff=True,
        )
        driver = DriverProfile.objects.create(
            driver_name='Trip Driver',
            terminal=self.terminal,
            license_number='LIC-054',
            body_number='055',
            plate_number='DEF-2055',
        )
        TripDispatch.objects.create(
            dispatch_number='DSP-DELETE-GUARD',
            driver=driver,
            terminal=self.terminal,
            trip_type=TripType.REGULAR,
            total_fare=0,
        )
        self.client.force_authenticate(user=administrator)

        response = self.client.delete(f'/api/fleet/{driver.id}/')

        self.assertEqual(response.status_code, 409)
        self.assertTrue(DriverProfile.objects.filter(pk=driver.id).exists())
