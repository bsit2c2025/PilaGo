from datetime import timedelta
from decimal import Decimal, InvalidOperation
import uuid

from django.db import IntegrityError, transaction
from django.db.models import Q
from django.utils import timezone
from rest_framework import permissions, serializers
from rest_framework.response import Response
from rest_framework.views import APIView
from accounts.permissions import IsTerminalAdmin

from drivers.models import DriverProfile, DriverStatus
from terminals.audit import record_audit
from terminals.models import DestinationZone, Terminal
from terminals.views import build_public_board_snapshot
from trips.dispatch_service import (
    broadcast_board_update,
    check_and_dispatch,
    generate_queue_number,
    select_regular_dispatch_entries,
)
from trips.fare_calculator import calculate_trip_fare
from trips.models import PassengerQueueEntry, QueueStatus, TripDispatch, TripType
from trips.serializers import PassengerQueueEntrySerializer

from .models import SyncChange, SyncCommand
from .serializers import SyncCommandEnvelopeSerializer, SyncPushSerializer


class SyncCommandError(Exception):
    def __init__(self, message, command_status=SyncCommand.Status.FAILED):
        super().__init__(message)
        self.command_status = command_status


def _acknowledgement(record):
    return {
        'command_id': str(record.command_id),
        'status': record.status,
        'result': record.response,
        'reason': record.rejection_reason,
        'sequence': record.result_sequence,
    }


def _ticket_for_queue_number(terminal, queue_number):
    return PassengerQueueEntry.objects.select_related('destination', 'terminal').filter(
        terminal=terminal,
    ).filter(
        Q(queue_number=queue_number) | Q(client_queue_number=queue_number),
    ).first()


def _ticket_result(entry):
    return dict(PassengerQueueEntrySerializer(entry).data)


class SyncPushView(APIView):
    permission_classes = [IsTerminalAdmin]

    def post(self, request):
        serializer = SyncPushSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        acknowledgements = [
            self._process_one(request, command)
            for command in serializer.validated_data['commands']
        ]
        last_change = SyncChange.objects.order_by('-sequence').values_list('sequence', flat=True).first() or 0
        return Response({'acknowledgements': acknowledgements, 'cursor': last_change})

    def _process_one(self, request, payload):
        command_id = payload['command_id']
        existing = SyncCommand.objects.filter(command_id=command_id).first()
        if existing:
            if not self._same_command(existing, request.user, payload):
                return {
                    'command_id': str(command_id),
                    'status': SyncCommand.Status.CONFLICT,
                    'result': {},
                    'reason': 'This command ID was already used for a different command.',
                    'sequence': existing.result_sequence,
                }
            return _acknowledgement(existing)

        try:
            with transaction.atomic():
                # Recheck after entering the transaction so retrying requests return
                # the first result and never repeat a committed domain change.
                existing = SyncCommand.objects.filter(command_id=command_id).first()
                if existing:
                    if not self._same_command(existing, request.user, payload):
                        return {
                            'command_id': str(command_id),
                            'status': SyncCommand.Status.CONFLICT,
                            'result': {},
                            'reason': 'This command ID was already used for a different command.',
                            'sequence': existing.result_sequence,
                        }
                    return _acknowledgement(existing)

                terminal_id = payload.get('terminal_id') or payload['payload'].get('terminal_id')
                terminal = None
                if terminal_id:
                    terminal = Terminal.objects.select_for_update().filter(pk=terminal_id, is_active=True).first()
                    if not terminal:
                        raise SyncCommandError('The command terminal is no longer active.', SyncCommand.Status.CONFLICT)

                if payload['actor_id'] != request.user.pk:
                    raise SyncCommandError('The command actor does not match the signed-in administrator.')

                command = SyncCommand.objects.create(
                    command_id=command_id,
                    device_id=payload['device_id'],
                    actor=request.user,
                    terminal=terminal,
                    command_type=payload['command_type'],
                    payload=payload['payload'],
                    client_created_at=payload.get('client_created_at'),
                    status=SyncCommand.Status.FAILED,
                )
                result = self._apply_command(request, command, terminal)
                change = SyncChange.objects.create(
                    command=command,
                    terminal=terminal,
                    entity_type=result['entity_type'],
                    entity_id=str(result['entity_id']),
                    data={
                        'command_id': str(command.command_id),
                        'command_type': command.command_type,
                        'result': result,
                    },
                )
                command.status = SyncCommand.Status.ACCEPTED
                command.response = result
                command.result_sequence = change.sequence
                command.save(update_fields=['status', 'response', 'result_sequence'])
                if terminal:
                    transaction.on_commit(lambda terminal_id=terminal.pk: broadcast_board_update(terminal_id))
                return _acknowledgement(command)
        except SyncCommandError as error:
            return self._store_failure(request, payload, error)
        except IntegrityError:
            existing = SyncCommand.objects.filter(command_id=command_id).first()
            if existing:
                if self._same_command(existing, request.user, payload):
                    return _acknowledgement(existing)
                return {
                    'command_id': str(command_id),
                    'status': SyncCommand.Status.CONFLICT,
                    'result': {},
                    'reason': 'This command ID was already used for a different command.',
                    'sequence': existing.result_sequence,
                }
            return self._store_failure(
                request,
                payload,
                SyncCommandError('The command could not be applied safely because it conflicts with server data.', SyncCommand.Status.CONFLICT),
            )

    @staticmethod
    def _same_command(record, actor, payload):
        raw_terminal_id = payload.get('terminal_id') or payload['payload'].get('terminal_id')
        stored_terminal_id = record.payload.get('terminal_id') or record.terminal_id
        try:
            terminal_id = int(raw_terminal_id) if raw_terminal_id else None
        except (TypeError, ValueError):
            terminal_id = None
        try:
            stored_terminal_id = int(stored_terminal_id) if stored_terminal_id else None
        except (TypeError, ValueError):
            stored_terminal_id = None
        return (
            record.actor_id == actor.pk
            and payload['actor_id'] == actor.pk
            and record.device_id == payload['device_id']
            and stored_terminal_id == terminal_id
            and record.command_type == payload['command_type']
            and record.payload == payload['payload']
        )

    @staticmethod
    def _store_failure(request, payload, error):
        raw_terminal_id = payload.get('terminal_id') or payload['payload'].get('terminal_id')
        try:
            terminal_id = int(raw_terminal_id) if raw_terminal_id else None
        except (TypeError, ValueError):
            terminal_id = None
        if terminal_id and not Terminal.objects.filter(pk=terminal_id).exists():
            terminal_id = None
        defaults = {
            'device_id': payload['device_id'],
            'actor': request.user,
            'terminal_id': terminal_id,
            'command_type': payload['command_type'],
            'payload': payload['payload'],
            'client_created_at': payload.get('client_created_at'),
            'status': error.command_status,
            'rejection_reason': str(error),
        }
        try:
            record, created = SyncCommand.objects.get_or_create(
                command_id=payload['command_id'],
                defaults=defaults,
            )
        except IntegrityError:
            record = SyncCommand.objects.get(command_id=payload['command_id'])
            created = False
        if not created:
            return _acknowledgement(record)
        return _acknowledgement(record)

    def _apply_command(self, request, command, terminal):
        payload = command.payload
        command_type = command.command_type
        if command_type == 'CREATE_TICKET':
            return self._create_ticket(request, command, terminal)
        if command_type in {'CALL_NEXT_DISPATCH', 'MANUAL_OVERRIDE_DISPATCH'}:
            return self._dispatch(request, command, terminal)
        if command_type == 'MARK_DEPARTED':
            return self._depart(request, command, terminal)
        if command_type == 'PROMOTE_TICKET':
            return self._queue_action(request, command, terminal, promote=True)
        if command_type == 'REMOVE_TICKET':
            return self._queue_action(request, command, terminal, promote=False)
        if command_type == 'UPDATE_FLEET':
            return self._update_fleet(request, command, terminal)
        raise SyncCommandError(f'Unsupported command type: {command_type}.')

    def _create_ticket(self, request, command, terminal):
        payload = command.payload
        if not terminal:
            raise SyncCommandError('A terminal is required to synchronize this ticket.')
        try:
            client_ticket_id = uuid.UUID(str(payload.get('client_ticket_id') or command.command_id))
            destination_id = int(payload['destination_id'])
            party_size = int(payload.get('party_size', 1))
        except (KeyError, TypeError, ValueError):
            raise SyncCommandError('The offline ticket is missing a valid ticket ID, destination, or party size.')
        if PassengerQueueEntry.objects.filter(client_ticket_id=client_ticket_id).exists():
            raise SyncCommandError('A ticket with this client ticket ID already exists.', SyncCommand.Status.CONFLICT)
        if party_size < 1 or party_size > 4:
            raise SyncCommandError('Party size must be between 1 and 4.')

        destination = DestinationZone.objects.filter(
            pk=destination_id,
            terminal=terminal,
            is_active=True,
        ).first()
        if not destination:
            raise SyncCommandError('The selected destination is no longer available.', SyncCommand.Status.CONFLICT)
        trip_type = payload.get('trip_type')
        if trip_type not in TripType.values:
            raise SyncCommandError('The offline ticket has an invalid ride type.')
        is_discounted = bool(payload.get('has_discount'))
        fare_override = (
            destination.shared_fare_override if trip_type == TripType.REGULAR
            else destination.solo_fare_override
        )
        fare_per_passenger = Decimal(str(calculate_trip_fare(
            distance_km=destination.distance_km,
            trip_type=trip_type,
            is_discounted=is_discounted,
            base_override=destination.base_fare_override,
            fare_override=fare_override,
        )['total_fare'])).quantize(Decimal('0.01'))
        fare = fare_per_passenger
        if trip_type == TripType.REGULAR:
            fare *= party_size
        if payload.get('quoted_fare') is not None:
            try:
                quoted_fare = Decimal(str(payload['quoted_fare'])).quantize(Decimal('0.01'))
            except (InvalidOperation, TypeError):
                raise SyncCommandError('The offline ticket fare snapshot is invalid.')
            if quoted_fare != fare:
                raise SyncCommandError(
                    'The fare changed while this device was offline. Review the fare and issue a new ticket.',
                    SyncCommand.Status.CONFLICT,
                )

        client_queue_number = str(payload.get('local_queue_number') or '').strip()
        if client_queue_number and PassengerQueueEntry.objects.filter(
            terminal=terminal,
            client_queue_number=client_queue_number,
        ).exists():
            raise SyncCommandError('This local queue code is already linked to another ticket.', SyncCommand.Status.CONFLICT)

        entry = PassengerQueueEntry.objects.create(
            user=request.user,
            terminal=terminal,
            destination=destination,
            passenger_name=str(payload.get('passenger_name') or '').strip()[:150],
            trip_type=trip_type,
            party_size=party_size,
            queue_number=generate_queue_number(terminal, trip_type),
            client_ticket_id=client_ticket_id,
            client_queue_number=client_queue_number,
            status=QueueStatus.WAITING,
            distance_km=destination.distance_km,
            is_discounted=is_discounted,
            computed_fare=fare,
        )
        check_and_dispatch(terminal.pk)
        entry.refresh_from_db()
        record_audit(
            request,
            'Offline Ticket Synchronized',
            f'Synchronized {entry.queue_number} for {destination.name} ({trip_type}).',
            terminal=terminal,
            reason=str(payload.get('reason') or ''),
            device_signature=command.device_id,
        )
        return {
            'entity_type': 'ticket',
            'entity_id': str(entry.client_ticket_id),
            'ticket': _ticket_result(entry),
            'local_queue_number': client_queue_number,
            'queue_snapshot': build_public_board_snapshot(terminal),
        }

    def _dispatch(self, request, command, terminal):
        payload = command.payload
        if not terminal:
            raise SyncCommandError('A terminal is required to synchronize this dispatch.')
        queue_numbers = payload.get('queue_numbers') or []
        if not queue_numbers:
            raise SyncCommandError('The dispatch has no ticket codes.')
        entries = [_ticket_for_queue_number(terminal, number) for number in queue_numbers]
        if any(entry is None or entry.status != QueueStatus.WAITING for entry in entries):
            raise SyncCommandError('One or more dispatch tickets are no longer waiting in this queue.', SyncCommand.Status.CONFLICT)
        if len({entry.trip_type for entry in entries}) != 1:
            raise SyncCommandError('A dispatch cannot combine different ride types.')
        trip_type = entries[0].trip_type
        driver = DriverProfile.objects.filter(
            terminal=terminal,
            status=DriverStatus.QUEUED,
            is_suspended=False,
        ).order_by('queue_entered_at', 'id').first()
        requested_body_number = str(payload.get('driver_body_number') or '')
        if not driver or driver.body_number != requested_body_number:
            raise SyncCommandError('The tricycle is no longer first in the server queue.', SyncCommand.Status.CONFLICT)

        override = command.command_type == 'MANUAL_OVERRIDE_DISPATCH'
        if override and not str(payload.get('reason') or '').strip():
            raise SyncCommandError('A manual override reason is required.')
        if not override and trip_type == TripType.REGULAR and PassengerQueueEntry.objects.filter(
            terminal=terminal,
            trip_type=TripType.SPECIAL,
            status=QueueStatus.WAITING,
        ).exists():
            raise SyncCommandError('A solo ticket reached the queue while this device was offline.', SyncCommand.Status.CONFLICT)
        if trip_type == TripType.SPECIAL and len(entries) != 1:
            raise SyncCommandError('A solo dispatch must contain exactly one ticket.')
        if trip_type == TripType.REGULAR:
            passenger_count = sum(max(1, entry.party_size) for entry in entries)
            if passenger_count > terminal.regular_capacity_per_tricycle:
                raise SyncCommandError('The dispatch exceeds terminal passenger capacity.')
            all_waiting = list(PassengerQueueEntry.objects.filter(
                terminal=terminal,
                trip_type=TripType.REGULAR,
                status=QueueStatus.WAITING,
            ).order_by('joined_at', 'id'))
            if not override:
                ordered_waiting = select_regular_dispatch_entries(
                    all_waiting,
                    terminal.regular_capacity_per_tricycle,
                )
                if [entry.pk for entry in ordered_waiting] != [entry.pk for entry in entries]:
                    raise SyncCommandError('The waiting queue changed while this device was offline.', SyncCommand.Status.CONFLICT)

        dispatch_id = str(payload.get('local_dispatch_id') or '').strip()
        if dispatch_id and TripDispatch.objects.filter(client_dispatch_id=dispatch_id).exists():
            raise SyncCommandError('This local dispatch ID is already in use.', SyncCommand.Status.CONFLICT)
        now = timezone.now()
        dispatch = TripDispatch.objects.create(
            dispatch_number=f'DSP-SYNC-{uuid.uuid4().hex[:12].upper()}',
            client_dispatch_id=dispatch_id,
            driver=driver,
            terminal=terminal,
            trip_type=trip_type,
            total_fare=sum((entry.computed_fare for entry in entries), Decimal('0.00')),
        )
        dispatch.passenger_entries.set(entries)
        for entry in entries:
            entry.status = QueueStatus.CALLED
            entry.called_at = now
            entry.save(update_fields=['status', 'called_at'])
        driver.status = DriverStatus.ASSIGNED
        driver.save(update_fields=['status'])
        action = 'Offline Manual Override Synchronized' if override else 'Offline FIFO Dispatch Synchronized'
        record_audit(
            request,
            action,
            f'Called {dispatch.dispatch_number} with {driver.body_number} and {len(entries)} ticket(s).',
            terminal=terminal,
            reason=str(payload.get('reason') or ''),
            device_signature=command.device_id,
        )
        return {
            'entity_type': 'dispatch',
            'entity_id': str(dispatch.pk),
            'terminal_id': terminal.pk,
            'dispatch_id': dispatch.pk,
            'client_dispatch_id': dispatch_id,
            'queue_snapshot': build_public_board_snapshot(terminal),
        }

    def _depart(self, request, command, terminal):
        payload = command.payload
        if not terminal:
            raise SyncCommandError('A terminal is required to synchronize this departure.')
        dispatch_id = payload.get('local_dispatch_id') or payload.get('dispatch_id')
        query = TripDispatch.objects.select_related('driver', 'terminal').filter(terminal=terminal)
        dispatch = query.filter(client_dispatch_id=str(dispatch_id)).first() if str(dispatch_id).startswith('local-') else None
        if not dispatch:
            try:
                dispatch = query.filter(pk=int(dispatch_id)).first()
            except (TypeError, ValueError):
                dispatch = None
        if not dispatch:
            raise SyncCommandError('The dispatch could not be found on the server.', SyncCommand.Status.CONFLICT)
        if dispatch.departed_at or dispatch.completed_at:
            raise SyncCommandError('This dispatch is no longer boarding.', SyncCommand.Status.CONFLICT)
        dispatch.departed_at = timezone.now()
        dispatch.save(update_fields=['departed_at'])
        dispatch.passenger_entries.update(status=QueueStatus.IN_TRANSIT)
        dispatch.driver.status = DriverStatus.ON_TRIP
        dispatch.driver.queue_entered_at = None
        dispatch.driver.save(update_fields=['status', 'queue_entered_at'])
        record_audit(
            request,
            'Offline Trip Departure Synchronized',
            f'{dispatch.driver.body_number} departed with {dispatch.passenger_entries.count()} ticket(s).',
            terminal=terminal,
            device_signature=command.device_id,
        )
        return {
            'entity_type': 'dispatch',
            'entity_id': str(dispatch.pk),
            'terminal_id': terminal.pk,
            'dispatch_id': dispatch.pk,
            'queue_snapshot': build_public_board_snapshot(terminal),
        }

    def _queue_action(self, request, command, terminal, *, promote):
        if not terminal:
            raise SyncCommandError('A terminal is required to synchronize this queue action.')
        queue_number = str(command.payload.get('queue_number') or '').strip().upper()
        entry = _ticket_for_queue_number(terminal, queue_number)
        if not entry or entry.status != QueueStatus.WAITING:
            raise SyncCommandError('This ticket is no longer in the waiting queue.', SyncCommand.Status.CONFLICT)
        reason = str(command.payload.get('reason') or '')
        if promote:
            queue = list(PassengerQueueEntry.objects.filter(
                terminal=terminal,
                trip_type=entry.trip_type,
                status=QueueStatus.WAITING,
            ).order_by('joined_at', 'id'))
            current_index = next((index for index, item in enumerate(queue) if item.pk == entry.pk), None)
            if current_index is None:
                raise SyncCommandError('The ticket could not be found in its waiting queue.', SyncCommand.Status.CONFLICT)
            if current_index:
                previous = queue[current_index - 1]
                entry.joined_at = previous.joined_at - timedelta(microseconds=1)
                entry.save(update_fields=['joined_at'])
            action_type = 'Offline Queue Promotion Synchronized'
            details = f'Promoted {entry.queue_number} by one FIFO position.'
        else:
            entry.status = QueueStatus.CANCELLED
            entry.save(update_fields=['status'])
            action_type = 'Offline Queue Removal Synchronized'
            details = f'Removed {entry.queue_number} from the waiting queue.'
        record_audit(
            request,
            action_type,
            details,
            terminal=terminal,
            reason=reason,
            device_signature=command.device_id,
        )
        return {
            'entity_type': 'ticket',
            'entity_id': str(entry.client_ticket_id),
            'terminal_id': terminal.pk,
            'ticket': _ticket_result(entry),
            'queue_snapshot': build_public_board_snapshot(terminal),
        }

    def _update_fleet(self, request, command, terminal):
        profile_id = command.payload.get('profile_id')
        action = command.payload.get('action')
        profile = DriverProfile.objects.select_related('terminal', 'user').filter(
            pk=profile_id,
            terminal=terminal,
        ).first() if terminal else None
        if not profile:
            raise SyncCommandError('The tricycle could not be found at this terminal.', SyncCommand.Status.CONFLICT)
        if action == 'checkin':
            if profile.is_suspended:
                raise SyncCommandError('A suspended tricycle cannot check in.', SyncCommand.Status.CONFLICT)
            if profile.status != DriverStatus.QUEUED:
                profile.status = DriverStatus.QUEUED
                profile.queue_entered_at = timezone.now()
                profile.save(update_fields=['status', 'queue_entered_at'])
            action_type = 'Offline Driver Check-In Synchronized'
            details = f'{profile.body_number} checked in to the FIFO queue.'
        elif action == 'suspend':
            profile.is_suspended = True
            profile.status = DriverStatus.PAUSED
            profile.queue_entered_at = None
            profile.save(update_fields=['is_suspended', 'status', 'queue_entered_at'])
            action_type = 'Offline Driver Suspension Synchronized'
            details = f'{profile.body_number} was suspended.'
        elif action == 'reinstate':
            profile.is_suspended = False
            if profile.status == DriverStatus.PAUSED:
                profile.status = DriverStatus.OFFLINE
                profile.queue_entered_at = None
            profile.save(update_fields=['is_suspended', 'status', 'queue_entered_at'])
            action_type = 'Offline Driver Reinstatement Synchronized'
            details = f'{profile.body_number} was reinstated.'
        else:
            raise SyncCommandError('Unsupported fleet action.')
        record_audit(
            request,
            action_type,
            details,
            terminal=terminal,
            reason=str(command.payload.get('reason') or ''),
            device_signature=command.device_id,
        )
        from drivers.serializers import DriverProfileSerializer
        return {
            'entity_type': 'fleet',
            'entity_id': str(profile.pk),
            'terminal_id': terminal.pk,
            'fleet_profile': dict(DriverProfileSerializer(profile).data),
            'queue_snapshot': build_public_board_snapshot(terminal),
        }


class SyncPullView(APIView):
    permission_classes = [IsTerminalAdmin]

    def get(self, request):
        cursor_value = request.query_params.get('cursor', '0')
        try:
            cursor = max(0, int(cursor_value))
        except (TypeError, ValueError):
            raise serializers.ValidationError({'cursor': 'Cursor must be a non-negative integer.'})
        changes = list(
            SyncChange.objects.select_related('command', 'terminal')
            .filter(sequence__gt=cursor)
            .order_by('sequence')[:200]
        )
        next_cursor = changes[-1].sequence if changes else cursor
        return Response({
            'results': [
                {
                    'sequence': change.sequence,
                    'command_id': str(change.command.command_id),
                    'terminal_id': change.terminal_id,
                    'entity_type': change.entity_type,
                    'entity_id': change.entity_id,
                    'data': change.data,
                    'created_at': change.created_at,
                }
                for change in changes
            ],
            'next_cursor': next_cursor,
            'has_more': len(changes) == 200,
        })
