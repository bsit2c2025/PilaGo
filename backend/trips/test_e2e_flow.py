from django.test import TestCase
from rest_framework.test import APIClient
from django.contrib.auth import get_user_model
from terminals.models import Terminal, DestinationZone
from drivers.models import DriverProfile, DriverStatus
from trips.models import PassengerQueueEntry, TripDispatch, QueueStatus, TripType

User = get_user_model()

class EndToEndPilaGoFlowTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.terminal = Terminal.objects.create(
            name="Bayan Central Terminal",
            code="bayan-central",
            address="Rizal Ave",
            regular_capacity_per_tricycle=4
        )
        self.dest1 = DestinationZone.objects.create(
            terminal=self.terminal,
            name="City Hall",
            distance_km=1.5
        )
        self.dest2 = DestinationZone.objects.create(
            terminal=self.terminal,
            name="Provincial High School",
            distance_km=2.0
        )

        # Driver Pedro is a fleet record, not an account.
        self.driver_pedro = DriverProfile.objects.create(
            driver_name="Driver Pedro",
            terminal=self.terminal,
            body_number="042",
            plate_number="ABC-1234",
            status=DriverStatus.QUEUED,
        )

        # Passenger Maria (Regular)
        self.p_maria = User.objects.create_user(
            username="passenger_maria", password="pass123", role="PASSENGER", discount_type="NONE"
        )

        # Passenger Carlos (Student with 20% discount verified)
        self.p_carlos = User.objects.create_user(
            username="student_carlos", password="pass123", role="PASSENGER",
            discount_type="STUDENT", is_discount_verified=True
        )

    def test_complete_passenger_and_driver_flow(self):
        # 1. Carlos calculates discounted fare
        self.client.force_authenticate(user=self.p_carlos)
        res = self.client.post('/api/fare/calculate/', {
            'destination_id': self.dest2.id,
            'trip_type': 'REGULAR'
        })
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.data['base_fare'], 16.00) # 20% off 20.00
        self.assertEqual(res.data['total_fare'], 16.00)

        # 2. Maria calculates regular fare
        self.client.force_authenticate(user=self.p_maria)
        res = self.client.post('/api/fare/calculate/', {
            'destination_id': self.dest1.id,
            'trip_type': 'REGULAR'
        })
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.data['base_fare'], 20.00)
        self.assertEqual(res.data['total_fare'], 20.00)

        dispatcher = User.objects.create_user(
            username='dispatcher',
            password='Dispatcher!Password92',
            role='ADMIN',
            is_staff=True,
        )
        self.client.force_authenticate(user=dispatcher)

        # 3. Staff issues a ticket for Maria
        res_join = self.client.post('/api/tickets/', {
            'terminal_id': self.terminal.id,
            'destination_id': self.dest1.id,
            'trip_type': 'REGULAR'
        })
        self.assertEqual(res_join.status_code, 201)
        self.assertEqual(res_join.data['queue_number'], 'R-001')
        self.assertEqual(res_join.data['status'], 'WAITING')

        # 4. Staff issues a discounted ticket for Carlos
        res_join_carlos = self.client.post('/api/tickets/', {
            'terminal_id': self.terminal.id,
            'destination_id': self.dest2.id,
            'trip_type': 'REGULAR',
            'has_discount': True,
        })
        self.assertEqual(res_join_carlos.status_code, 201)
        self.assertEqual(res_join_carlos.data['queue_number'], 'R-002')
        self.assertEqual(res_join_carlos.data['people_ahead'], 1)

        # 5. Public Board check while waiting
        res_board = self.client.get('/api/public/board/bayan-central/')
        self.assertEqual(res_board.status_code, 200)
        self.assertEqual(res_board.data['waiting_regular_count'], 2)
        self.assertEqual(res_board.data['upcoming_regular'], ['R-001', 'R-002'])

        # 6. Two more passengers join to hit capacity of 4
        for i in range(3, 5):
            self.client.post('/api/tickets/', {
                'terminal_id': self.terminal.id,
                'destination_id': self.dest1.id,
                'trip_type': 'REGULAR'
            })

        # 7. Check that capacity of 4 automatically triggered dispatch for Driver Pedro (#042)
        self.driver_pedro.refresh_from_db()
        self.assertEqual(self.driver_pedro.status, DriverStatus.ASSIGNED)

        # 8. The administrator completes the trip and returns the tricycle to queue.
        dispatch = TripDispatch.objects.get(driver=self.driver_pedro)
        self.assertEqual(dispatch.total_fare, 76.00)
        self.assertEqual(dispatch.passenger_entries.count(), 4)
        res_depart = self.client.post(f'/api/dispatch/{dispatch.id}/depart/')
        self.assertEqual(res_depart.status_code, 200)
        res_complete = self.client.post(f'/api/dispatch/{dispatch.id}/complete/')
        self.assertEqual(res_complete.status_code, 200)
        self.driver_pedro.refresh_from_db()
        self.assertEqual(self.driver_pedro.status, DriverStatus.QUEUED)
