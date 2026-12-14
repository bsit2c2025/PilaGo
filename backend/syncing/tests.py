import uuid

from django.contrib.auth import get_user_model
from django.test import TestCase
from rest_framework.test import APIClient

from drivers.models import DriverProfile, DriverStatus
from terminals.models import AuditLog, DestinationZone, Terminal
from trips.models import PassengerQueueEntry, QueueStatus, TripDispatch, TripType

from .models import SyncChange, SyncCommand

User = get_user_model()


class SyncPushTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            username='sync-admin',
            password='demo-password',
            role='ADMIN',
            is_staff=True,
        )
        self.terminal = Terminal.objects.create(
            name='Sync Test Terminal',
            code='sync-test-terminal',
            address='Test address',
        )
        self.destination = DestinationZone.objects.create(
            terminal=self.terminal,
            name='Sync Test Destination',
            distance_km='1.50',
        )
        self.client = APIClient()
        self.client.force_authenticate(self.user)

    def command(self, command_id=None, command_type='CREATE_TICKET', payload=None):
        command_id = command_id or uuid.uuid4()
        return {
            'command_id': str(command_id),
            'device_id': 'test-device-uuid',
            'actor_id': self.user.pk,
            'terminal_id': self.terminal.pk,
            'command_type': command_type,
            'client_created_at': '2026-12-11T00:00:00Z',
            'payload': payload or {
                'client_ticket_id': str(command_id),
                'terminal_id': self.terminal.pk,
                'destination_id': self.destination.pk,
                'trip_type': TripType.REGULAR,
                'party_size': 1,
                'passenger_name': 'Walk-Up Test',
                'has_discount': False,
                'reason': 'Offline demo ticket',
                'local_queue_number': f'R-L{str(command_id).replace("-", "")[:10]}',
                'quoted_fare': 20,
            },
        }

    def push(self, *commands):
        return self.client.post('/api/sync/push/', {'commands': list(commands)}, format='json')

    def test_replaying_same_ticket_command_creates_one_ticket_and_audit(self):
        command = self.command()

        first = self.push(command)
        second = self.push(command)

        self.assertEqual(first.status_code, 200)
        self.assertEqual(first.data['acknowledgements'][0]['status'], 'accepted')
        self.assertEqual(second.data['acknowledgements'][0], first.data['acknowledgements'][0])
        self.assertEqual(PassengerQueueEntry.objects.count(), 1)
        self.assertEqual(AuditLog.objects.count(), 1)
        self.assertEqual(SyncChange.objects.count(), 1)

    def test_reusing_command_id_with_different_payload_does_not_mutate_ticket(self):
        command = self.command()
        self.push(command)
        changed = self.command(
            command_id=uuid.UUID(command['command_id']),
            payload={**command['payload'], 'passenger_name': 'Changed Payload'},
        )

        response = self.push(changed)

        self.assertEqual(response.data['acknowledgements'][0]['status'], 'conflict')
        self.assertEqual(PassengerQueueEntry.objects.count(), 1)
        self.assertEqual(PassengerQueueEntry.objects.get().passenger_name, 'Walk-Up Test')
        self.assertEqual(AuditLog.objects.count(), 1)

    def test_changed_fare_is_rejected_without_a_ticket(self):
        command = self.command(payload={
            'client_ticket_id': str(uuid.uuid4()),
            'terminal_id': self.terminal.pk,
            'destination_id': self.destination.pk,
            'trip_type': TripType.REGULAR,
            'party_size': 1,
            'has_discount': False,
            'local_queue_number': f'R-L{uuid.uuid4().hex[:10]}',
            'quoted_fare': 99,
        })

        response = self.push(command)

        self.assertEqual(response.data['acknowledgements'][0]['status'], 'conflict')
        self.assertEqual(PassengerQueueEntry.objects.count(), 0)
        self.assertEqual(AuditLog.objects.count(), 0)
        self.assertEqual(SyncCommand.objects.get().status, SyncCommand.Status.CONFLICT)

    def test_client_ticket_uuid_cannot_be_claimed_by_another_command(self):
        first = self.command()
        self.push(first)
        second_payload = {
            **first['payload'],
            'local_queue_number': f'R-L{uuid.uuid4().hex[:10]}',
        }
        second = self.command(payload=second_payload)

        response = self.push(second)

        self.assertEqual(response.data['acknowledgements'][0]['status'], 'conflict')
        self.assertEqual(PassengerQueueEntry.objects.count(), 1)
        self.assertEqual(AuditLog.objects.count(), 1)

    def test_ticket_dispatch_and_departure_sync_in_order(self):
        DriverProfile.objects.create(
            driver_name='Queued Driver',
            terminal=self.terminal,
            license_number='TEST-LICENSE',
            body_number='007',
            plate_number='TEST-PLATE',
            status=DriverStatus.QUEUED,
        )
        create = self.command()
        local_dispatch_id = f'local-{uuid.uuid4()}'
        call_next = self.command(
            command_type='CALL_NEXT_DISPATCH',
            payload={
                'terminal_id': self.terminal.pk,
                'local_dispatch_id': local_dispatch_id,
                'queue_numbers': [create['payload']['local_queue_number']],
                'driver_body_number': '007',
                'reason': '',
            },
        )
        depart = self.command(
            command_type='MARK_DEPARTED',
            payload={
                'terminal_id': self.terminal.pk,
                'dispatch_id': local_dispatch_id,
                'local_dispatch_id': local_dispatch_id,
            },
        )

        response = self.push(create, call_next, depart)
        replay = self.push(create, call_next, depart)

        self.assertEqual(
            [ack['status'] for ack in response.data['acknowledgements']],
            ['accepted', 'accepted', 'accepted'],
        )
        ticket = PassengerQueueEntry.objects.get()
        dispatch = TripDispatch.objects.get()
        driver = DriverProfile.objects.get()
        self.assertEqual(ticket.status, QueueStatus.IN_TRANSIT)
        self.assertTrue(dispatch.departed_at)
        self.assertEqual(dispatch.client_dispatch_id, local_dispatch_id)
        self.assertEqual(driver.status, DriverStatus.ON_TRIP)
        self.assertEqual(AuditLog.objects.count(), 3)
        self.assertEqual([ack['status'] for ack in replay.data['acknowledgements']], ['accepted'] * 3)
        self.assertEqual(TripDispatch.objects.count(), 1)
        self.assertEqual(SyncChange.objects.count(), 3)

    def test_sync_dispatch_uses_party_sizes_as_passenger_capacity(self):
        DriverProfile.objects.create(
            driver_name='Party Driver',
            terminal=self.terminal,
            license_number='PARTY-LICENSE',
            body_number='008',
            plate_number='PARTY-008',
            status=DriverStatus.QUEUED,
        )
        first = self.command()
        first['payload'] = {
            **first['payload'],
            'party_size': 2,
            'quoted_fare': 40,
        }
        second = self.command()
        second['payload'] = {
            **second['payload'],
            'party_size': 2,
            'quoted_fare': 40,
        }
        response = self.push(first, second)

        statuses = [ack['status'] for ack in response.data['acknowledgements']]
        self.assertEqual(
            statuses,
            ['accepted', 'accepted'],
            response.data['acknowledgements'],
        )
        dispatch = TripDispatch.objects.get()
        self.assertEqual(dispatch.passenger_entries.count(), 2)
        self.assertEqual(
            sum(dispatch.passenger_entries.values_list('party_size', flat=True)),
            4,
        )


class SyncPullTests(TestCase):
    def setUp(self):
        user = User.objects.create_user(
            username='sync-pull-admin',
            password='demo-password',
            role='ADMIN',
            is_staff=True,
        )
        self.client = APIClient()
        self.client.force_authenticate(user)
        self.terminal = Terminal.objects.create(
            name='Pull Test Terminal',
            code='pull-test-terminal',
            address='Test address',
        )
        self.command = SyncCommand.objects.create(
            command_id=uuid.uuid4(),
            device_id='test-device-uuid',
            actor=user,
            terminal=self.terminal,
            command_type='TEST',
            payload={},
            status=SyncCommand.Status.ACCEPTED,
            response={'entity_type': 'queue', 'entity_id': str(self.terminal.pk)},
        )
        self.change = SyncChange.objects.create(
            command=self.command,
            terminal=self.terminal,
            entity_type='queue',
            entity_id=str(self.terminal.pk),
            data={'terminal_id': self.terminal.pk, 'queue_snapshot': {'upcoming_regular': ['R-001']}},
        )

    def test_replaying_cursor_returns_same_change_without_writing(self):
        first = self.client.get('/api/sync/pull/?cursor=0')
        replay = self.client.get('/api/sync/pull/?cursor=0')

        self.assertEqual(first.status_code, 200)
        self.assertEqual(first.data, replay.data)
        self.assertEqual(first.data['next_cursor'], self.change.sequence)
        self.assertEqual(SyncChange.objects.count(), 1)
