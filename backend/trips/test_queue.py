from django.test import TestCase
from django.contrib.auth import get_user_model
from terminals.models import Terminal, DestinationZone
from drivers.models import DriverProfile, DriverStatus
from trips.models import PassengerQueueEntry, TripDispatch, QueueStatus, TripType
from trips.dispatch_service import check_and_dispatch, generate_queue_number
from django.utils import timezone
from rest_framework.test import APIClient
from decimal import Decimal

User = get_user_model()

class QueueDispatchTests(TestCase):
    def setUp(self):
        self.terminal = Terminal.objects.create(
            name="Test Terminal",
            code="test-term",
            address="Test Address",
            regular_capacity_per_tricycle=4
        )
        self.dest = DestinationZone.objects.create(
            terminal=self.terminal,
            name="Test Plaza",
            distance_km=1.5
        )

        # Create two driver profiles
        self.driver1 = DriverProfile.objects.create(
            driver_name="Driver One", terminal=self.terminal, body_number="001",
            plate_number="AAA-111", status=DriverStatus.QUEUED,
            queue_entered_at=timezone.now()
        )

        self.driver2 = DriverProfile.objects.create(
            driver_name="Driver Two", terminal=self.terminal, body_number="002",
            plate_number="BBB-222", status=DriverStatus.QUEUED,
            queue_entered_at=timezone.now() + timezone.timedelta(minutes=2)
        )

    def test_fifo_ordering(self):
        # Driver 1 entered before Driver 2, so Driver 1 is head of queue
        head = DriverProfile.objects.filter(terminal=self.terminal, status=DriverStatus.QUEUED).order_by('queue_entered_at').first()
        self.assertEqual(head.id, self.driver1.id)

    def test_regular_batch_dispatch_at_capacity(self):
        # Join 4 passengers
        passengers = []
        for i in range(4):
            u = User.objects.create_user(username=f"p{i}")
            p = PassengerQueueEntry.objects.create(
                user=u, terminal=self.terminal, destination=self.dest,
                trip_type=TripType.REGULAR, party_size=1,
                queue_number=f"R-00{i+1}", status=QueueStatus.WAITING,
                distance_km=1.5, computed_fare=20.00
            )
            passengers.append(p)

        dispatch = check_and_dispatch(self.terminal.id)
        self.assertIsNotNone(dispatch)
        self.assertEqual(dispatch.driver.id, self.driver1.id)
        self.assertEqual(dispatch.total_fare, 80.00)
        self.assertEqual(dispatch.passenger_entries.count(), 4)

        # Check driver status updated to ASSIGNED
        self.driver1.refresh_from_db()
        self.assertEqual(self.driver1.status, DriverStatus.ASSIGNED)

    def test_regular_batch_dispatch_uses_party_size_capacity(self):
        for index, party_size in enumerate((3, 1, 2), start=1):
            PassengerQueueEntry.objects.create(
                user=User.objects.create_user(username=f'party-{index}'),
                terminal=self.terminal,
                destination=self.dest,
                trip_type=TripType.REGULAR,
                party_size=party_size,
                queue_number=f'R-P{index}',
                status=QueueStatus.WAITING,
                distance_km=1.5,
                computed_fare=Decimal(party_size) * Decimal('20.00'),
            )

        dispatch = check_and_dispatch(self.terminal.id)

        self.assertIsNotNone(dispatch)
        dispatched = sum(
            entry.party_size
            for entry in dispatch.passenger_entries.all()
        )
        self.assertEqual(dispatched, 4)
        self.assertEqual(dispatch.passenger_entries.count(), 2)

    def test_special_trip_instant_dispatch(self):
        u = User.objects.create_user(username="special_pax")
        p = PassengerQueueEntry.objects.create(
            user=u, terminal=self.terminal, destination=self.dest,
            trip_type=TripType.SPECIAL, party_size=1,
            queue_number="S-001", status=QueueStatus.WAITING,
            distance_km=1.5, computed_fare=60.00
        )

        dispatch = check_and_dispatch(self.terminal.id)
        self.assertIsNotNone(dispatch)
        self.assertEqual(dispatch.driver.id, self.driver1.id)
        self.assertEqual(dispatch.trip_type, TripType.SPECIAL)
        self.assertEqual(dispatch.total_fare, 60.00)

    def test_manual_driver_override_dispatch(self):
        # Only 2 passengers waiting
        for i in range(2):
            u = User.objects.create_user(username=f"manual_p{i}")
            PassengerQueueEntry.objects.create(
                user=u, terminal=self.terminal, destination=self.dest,
                trip_type=TripType.REGULAR, party_size=1,
                queue_number=f"R-00{i+1}", status=QueueStatus.WAITING,
                distance_km=1.5, computed_fare=20.00
            )

        # Auto dispatch does nothing since count < 4
        dispatch_auto = check_and_dispatch(self.terminal.id, manual_override=False)
        self.assertIsNone(dispatch_auto)

        # Driver triggers manual override
        dispatch_manual = check_and_dispatch(self.terminal.id, manual_override=True, driver_override_profile=self.driver1)
        self.assertIsNotNone(dispatch_manual)
        self.assertEqual(dispatch_manual.passenger_entries.count(), 2)
        self.assertEqual(dispatch_manual.total_fare, 40.00)

    def test_manual_dispatch_rejects_second_driver_in_fifo_queue(self):
        PassengerQueueEntry.objects.create(
            user=User.objects.create_user(username='manual_second'),
            terminal=self.terminal,
            destination=self.dest,
            trip_type=TripType.REGULAR,
            party_size=1,
            queue_number='R-009',
            status=QueueStatus.WAITING,
            distance_km=1.5,
            computed_fare=20.00,
        )

        dispatch = check_and_dispatch(
            self.terminal.id,
            manual_override=True,
            driver_override_profile=self.driver2,
        )

        self.assertIsNone(dispatch)
        self.driver1.refresh_from_db()
        self.driver2.refresh_from_db()
        self.assertEqual(self.driver1.status, DriverStatus.QUEUED)
        self.assertEqual(self.driver2.status, DriverStatus.QUEUED)

    def test_ticket_party_fare_is_snapshotted(self):
        self.dest.shared_fare_override = Decimal('18.00')
        self.dest.save(update_fields=['shared_fare_override'])
        client = APIClient()
        administrator = User.objects.create_user(
            username='ticket-admin',
            password='Admin!Password92',
            role='ADMIN',
            is_staff=True,
        )
        client.force_authenticate(user=administrator)
        response = client.post('/api/tickets/', {
            'terminal_id': self.terminal.id,
            'destination_id': self.dest.id,
            'trip_type': 'REGULAR',
            'party_size': 3,
        }, format='json')

        self.assertEqual(response.status_code, 201)
        entry = PassengerQueueEntry.objects.get(queue_number=response.data['queue_number'])
        self.assertEqual(entry.party_size, 3)
        self.assertEqual(entry.per_passenger_fare, Decimal('18.00'))
        self.assertEqual(entry.computed_fare, Decimal('54.00'))

    def test_only_staff_can_create_tickets_or_join_queue(self):
        client = APIClient()
        passenger = User.objects.create_user(username='queue-passenger', password='User!Password92')
        self.assertEqual(client.post('/api/tickets/', {}, format='json').status_code, 401)
        self.assertEqual(client.post('/api/queue/join/', {}, format='json').status_code, 401)

        client.force_authenticate(user=passenger)
        self.assertEqual(client.post('/api/tickets/', {}, format='json').status_code, 403)
        self.assertEqual(client.post('/api/queue/join/', {}, format='json').status_code, 403)
        self.assertFalse(PassengerQueueEntry.objects.exists())
