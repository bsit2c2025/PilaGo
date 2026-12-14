from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from django.db import transaction
from django.shortcuts import get_object_or_404
from django.utils import timezone
from datetime import timedelta
from .models import PassengerQueueEntry, TripDispatch, QueueStatus, TripType
from .serializers import (
    FareCalculationRequestSerializer,
    JoinQueueSerializer,
    PassengerQueueEntrySerializer,
)
from .fare_calculator import calculate_trip_fare
from .dispatch_service import generate_queue_number, check_and_dispatch, broadcast_board_update
from terminals.models import DestinationZone, Terminal
from drivers.models import DriverProfile
from drivers.models import DriverStatus
from terminals.audit import record_audit
from accounts.permissions import IsTerminalAdmin

class FareCalculateView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = FareCalculationRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        dest_id = serializer.validated_data['destination_id']
        trip_type = serializer.validated_data['trip_type']

        try:
            destination = DestinationZone.objects.get(id=dest_id, is_active=True)
        except DestinationZone.DoesNotExist:
            return Response({'error': 'Destination not found'}, status=status.HTTP_404_NOT_FOUND)

        is_discounted = False
        if (
            request.user.is_authenticated
            and request.user.is_discount_verified
            and request.user.discount_type != 'NONE'
            and serializer.validated_data.get('has_discount', False)
        ):
            is_discounted = True

        result = calculate_trip_fare(
            distance_km=destination.distance_km,
            trip_type=trip_type,
            is_discounted=is_discounted,
            base_override=destination.base_fare_override,
            fare_override=(
                destination.shared_fare_override if trip_type == TripType.REGULAR
                else destination.solo_fare_override
            ),
        )
        result['destination_name'] = destination.name
        result['terminal_name'] = destination.terminal.name
        return Response(result)

class JoinQueueView(APIView):
    permission_classes = [IsTerminalAdmin]

    def post(self, request):
        serializer = JoinQueueSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        # Check if passenger is already active in a queue
        existing = PassengerQueueEntry.objects.filter(
            user=request.user,
            status__in=[QueueStatus.WAITING, QueueStatus.CALLED, QueueStatus.IN_TRANSIT]
        ).first()

        if existing:
            return Response({
                'message': 'You already have an active queue entry.',
                'entry': PassengerQueueEntrySerializer(existing).data
            }, status=status.HTTP_400_BAD_REQUEST)

        # Resolve destination
        try:
            destination = DestinationZone.objects.get(id=data['destination_id'], is_active=True)
        except DestinationZone.DoesNotExist:
            return Response({'error': 'Destination not found'}, status=status.HTTP_404_NOT_FOUND)

        terminal = destination.terminal
        trip_type = data['trip_type']
        party_size = data.get('party_size', 1)

        # Check discount
        is_discounted = request.user.is_discount_verified and request.user.discount_type != 'NONE'

        fare_calc = calculate_trip_fare(
            distance_km=destination.distance_km,
            trip_type=trip_type,
            is_discounted=is_discounted,
            base_override=destination.base_fare_override,
            fare_override=(
                destination.shared_fare_override if trip_type == TripType.REGULAR
                else destination.solo_fare_override
            ),
        )

        per_passenger_fare = fare_calc['total_fare']
        computed_fare = per_passenger_fare * party_size

        queue_number = generate_queue_number(terminal, trip_type)

        entry = PassengerQueueEntry.objects.create(
            user=request.user,
            terminal=terminal,
            destination=destination,
            trip_type=trip_type,
            party_size=party_size,
            queue_number=queue_number,
            status=QueueStatus.WAITING,
            distance_km=destination.distance_km,
            is_discounted=is_discounted,
            per_passenger_fare=per_passenger_fare,
            computed_fare=computed_fare
        )

        # Check if immediate dispatch can happen
        check_and_dispatch(terminal.id)
        broadcast_board_update(terminal.id)

        # Re-fetch entry in case it was immediately assigned
        entry.refresh_from_db()

        return Response(PassengerQueueEntrySerializer(entry).data, status=status.HTTP_201_CREATED)


class TicketCreateView(APIView):
    """Create a passenger ticket from the authenticated dispatcher workflow."""
    permission_classes = [IsTerminalAdmin]

    def post(self, request):
        serializer = JoinQueueSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        try:
            destination = DestinationZone.objects.select_related('terminal').get(
                id=data['destination_id'],
                is_active=True,
                terminal__is_active=True,
            )
        except DestinationZone.DoesNotExist:
            return Response({'error': 'Destination not found'}, status=status.HTTP_404_NOT_FOUND)

        requested_terminal_id = data.get('terminal_id')
        if requested_terminal_id and destination.terminal_id != requested_terminal_id:
            return Response({'error': 'Destination is not part of the selected terminal.'}, status=status.HTTP_400_BAD_REQUEST)

        user = request.user if request.user.is_authenticated else None
        verified_discount = bool(
            user
            and user.is_discount_verified
            and user.discount_type != 'NONE'
            and data.get('has_discount', False)
        )
        admin_discount = bool(
            request.user.is_authenticated
            and request.user.is_staff
            and request.data.get('has_discount')
        )
        is_discounted = verified_discount or admin_discount
        trip_type = data['trip_type']
        party_size = data.get('party_size', 1)
        fare_override = (
            destination.shared_fare_override if trip_type == TripType.REGULAR
            else destination.solo_fare_override
        )
        fare_calc = calculate_trip_fare(
            distance_km=destination.distance_km,
            trip_type=trip_type,
            is_discounted=is_discounted,
            base_override=destination.base_fare_override,
            fare_override=fare_override,
        )
        per_passenger_fare = fare_calc['total_fare']
        computed_fare = per_passenger_fare * party_size

        with transaction.atomic():
            entry = PassengerQueueEntry.objects.create(
                user=user,
                passenger_name=data.get('passenger_name', '').strip() or (
                    user.get_full_name() if user else ''
                ),
                terminal=destination.terminal,
                destination=destination,
                trip_type=trip_type,
                party_size=party_size,
                queue_number=generate_queue_number(destination.terminal, trip_type),
                status=QueueStatus.WAITING,
                distance_km=destination.distance_km,
                is_discounted=is_discounted,
                per_passenger_fare=per_passenger_fare,
                computed_fare=computed_fare,
            )
            dispatch = check_and_dispatch(destination.terminal_id)
            entry.refresh_from_db()

        if user and user.is_staff:
            record_audit(
                request,
                'Walk-Up Ticket Issued',
                f'Issued {entry.queue_number} for {destination.name} ({trip_type})'
                f'{" with an operator-confirmed 20% discount" if is_discounted else ""}.',
                terminal=destination.terminal,
                reason=str(request.data.get('reason', '')).strip(),
            )
        if not dispatch:
            from .dispatch_service import broadcast_board_update
            broadcast_board_update(destination.terminal_id)
        response = PassengerQueueEntrySerializer(entry).data
        response['discount_applied'] = is_discounted
        response['ticket_qr_payload'] = entry.ticket_qr_token
        return Response(response, status=status.HTTP_201_CREATED)

class MyQueueStatusView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        entry = PassengerQueueEntry.objects.filter(
            user=request.user,
            status__in=[QueueStatus.WAITING, QueueStatus.CALLED, QueueStatus.IN_TRANSIT]
        ).first()

        if not entry:
            return Response({'has_active_queue': False})

        return Response({
            'has_active_queue': True,
            'entry': PassengerQueueEntrySerializer(entry).data
        })

class CancelQueueView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, entry_id):
        try:
            entry = PassengerQueueEntry.objects.get(id=entry_id, user=request.user, status=QueueStatus.WAITING)
        except PassengerQueueEntry.DoesNotExist:
            return Response({'error': 'Active waiting entry not found'}, status=status.HTTP_404_NOT_FOUND)

        entry.status = QueueStatus.CANCELLED
        entry.save()

        broadcast_board_update(entry.terminal_id)

        return Response({'message': 'Queue entry cancelled successfully.'})

class TripTicketDetailView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request, token):
        try:
            entry = PassengerQueueEntry.objects.get(ticket_qr_token=token)
        except PassengerQueueEntry.DoesNotExist:
            return Response({'error': 'Invalid ticket token'}, status=status.HTTP_404_NOT_FOUND)

        dispatch = entry.trip_dispatches.first()
        assigned_driver = None
        if dispatch:
            driver = dispatch.driver
            assigned_driver = {
                'body_number': driver.body_number,
                'plate_number': driver.plate_number,
                'driver_name': driver.driver_name,
            }

        return Response({
            'ticket_token': entry.ticket_qr_token,
            'queue_number': entry.queue_number,
            'status': entry.status,
            'terminal_name': entry.terminal.name,
            'destination_name': entry.destination.name,
            'distance_km': float(entry.distance_km),
            'trip_type': entry.trip_type,
            'party_size': entry.party_size,
            'passenger_name': entry.passenger_name or ((entry.user.get_full_name() or entry.user.username) if entry.user else 'Walk-In Commuter'),
            'is_discounted': entry.is_discounted,
            'per_passenger_fare': float(entry.per_passenger_fare),
            'computed_fare': float(entry.computed_fare),
            'assigned_driver': assigned_driver,
            'joined_at': entry.joined_at,
            'called_at': entry.called_at,
        })

class ValidateBoardingTicketView(APIView):
    permission_classes = [IsTerminalAdmin]

    def post(self, request):
        raw_token = request.data.get('ticket_token', '').strip()
        if not raw_token:
            return Response({'error': 'Ticket token is required'}, status=status.HTTP_400_BAD_REQUEST)

        # If a full URL is scanned, extract token
        token = raw_token.split('/')[-1].strip()

        try:
            entry = PassengerQueueEntry.objects.get(ticket_qr_token=token)
        except PassengerQueueEntry.DoesNotExist:
            return Response({'error': f'Invalid ticket token: {token}'}, status=status.HTTP_404_NOT_FOUND)

        dispatch = entry.trip_dispatches.filter(completed_at__isnull=True).first()
        if not dispatch:
            return Response({
                'error': f'Ticket {entry.queue_number} is not assigned to an active dispatch.'
            }, status=status.HTTP_409_CONFLICT)

        was_already_boarded = entry.is_boarded
        entry.is_boarded = True
        if not entry.boarded_at:
            entry.boarded_at = timezone.now()
        entry.save()

        return Response({
            'success': True,
            'message': 'Passenger verified and marked boarded!' if not was_already_boarded else 'Passenger was already verified.',
            'was_already_boarded': was_already_boarded,
            'passenger': {
                'id': entry.id,
                'queue_number': entry.queue_number,
                'passenger_name': entry.passenger_name or ((entry.user.get_full_name() or entry.user.username) if entry.user else 'Walk-In Commuter'),
                'destination': entry.destination.name,
                'computed_fare': float(entry.computed_fare),
                'is_discounted': entry.is_discounted,
                'is_boarded': True,
            }
        })


class AdminCallNextView(APIView):
    permission_classes = [IsTerminalAdmin]

    def post(self, request):
        terminal_id = request.data.get('terminal_id')
        terminal = get_object_or_404(Terminal, pk=terminal_id, is_active=True)
        dispatch = check_and_dispatch(terminal.id, manual_override=True)
        if not dispatch:
            return Response(
                {'error': 'No waiting passengers or queued tricycles are available.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        record_audit(
            request,
            'FIFO Dispatch',
            f'Called {dispatch.dispatch_number} to Bay with {dispatch.driver.body_number} and {dispatch.passenger_entries.count()} ticket(s).',
            terminal=terminal,
            reason=str(request.data.get('reason', '')).strip(),
        )
        return Response({
            'id': dispatch.id,
            'dispatch_number': dispatch.dispatch_number,
            'trip_type': dispatch.trip_type,
            'body_number': dispatch.driver.body_number,
            'queue_numbers': list(dispatch.passenger_entries.values_list('queue_number', flat=True)),
        }, status=status.HTTP_201_CREATED)


class AdminDepartView(APIView):
    permission_classes = [IsTerminalAdmin]

    def post(self, request, dispatch_id):
        dispatch = get_object_or_404(
            TripDispatch.objects.select_related('terminal', 'driver'),
            pk=dispatch_id,
            completed_at__isnull=True,
        )
        if dispatch.departed_at:
            return Response({'error': 'This dispatch has already departed.'}, status=status.HTTP_400_BAD_REQUEST)
        dispatch.departed_at = timezone.now()
        dispatch.save(update_fields=['departed_at'])
        dispatch.passenger_entries.update(status=QueueStatus.IN_TRANSIT)
        dispatch.driver.status = DriverStatus.ON_TRIP
        dispatch.driver.queue_entered_at = None
        dispatch.driver.save(update_fields=['status', 'queue_entered_at'])
        record_audit(
            request,
            'Trip Departed',
            f'{dispatch.driver.body_number} departed with {dispatch.passenger_entries.count()} ticket(s).',
            terminal=dispatch.terminal,
        )
        from .dispatch_service import broadcast_board_update
        broadcast_board_update(dispatch.terminal_id)
        return Response({'status': 'departed', 'dispatch_id': dispatch.id})


class AdminCompleteTripView(APIView):
    permission_classes = [IsTerminalAdmin]

    def post(self, request, dispatch_id):
        dispatch = get_object_or_404(
            TripDispatch.objects.select_related('terminal', 'driver'),
            pk=dispatch_id,
            completed_at__isnull=True,
        )
        if not dispatch.departed_at:
            return Response(
                {'error': 'The trip must be marked departed before it can be completed.'},
                status=status.HTTP_409_CONFLICT,
            )

        now = timezone.now()
        with transaction.atomic():
            dispatch.completed_at = now
            dispatch.save(update_fields=['completed_at'])
            dispatch.passenger_entries.update(
                status=QueueStatus.COMPLETED,
                completed_at=now,
            )
            driver = dispatch.driver
            if dispatch.terminal.is_active and not driver.is_suspended:
                driver.status = DriverStatus.QUEUED
                driver.queue_entered_at = now
            else:
                driver.status = DriverStatus.OFFLINE
                driver.queue_entered_at = None
            driver.save(update_fields=['status', 'queue_entered_at'])

        record_audit(
            request,
            'Trip Completed',
            f'{driver.body_number} completed {dispatch.dispatch_number}.',
            terminal=dispatch.terminal,
        )
        broadcast_board_update(dispatch.terminal_id)
        return Response({'status': 'completed', 'dispatch_id': dispatch.id})


class AdminManualOverrideView(APIView):
    permission_classes = [IsTerminalAdmin]

    def post(self, request):
        terminal = get_object_or_404(Terminal, pk=request.data.get('terminal_id'), is_active=True)
        ticket_code = str(request.data.get('ticket_code', '')).strip().upper()
        reason = str(request.data.get('reason', '')).strip()
        if not ticket_code or not reason:
            return Response({'error': 'Ticket code and override reason are required.'}, status=status.HTTP_400_BAD_REQUEST)
        entry = get_object_or_404(
            PassengerQueueEntry.objects.select_related('destination'),
            terminal=terminal,
            queue_number=ticket_code,
            status=QueueStatus.WAITING,
        )
        driver = DriverProfile.objects.filter(
            terminal=terminal,
            status=DriverStatus.QUEUED,
            is_suspended=False,
        ).order_by('queue_entered_at').first()
        if not driver:
            return Response({'error': 'No queued tricycle is available.'}, status=status.HTTP_400_BAD_REQUEST)

        with transaction.atomic():
            dispatch = TripDispatch.objects.create(
                dispatch_number=f'DSP-OVR-{timezone.now():%y%m%d%H%M%S}-{entry.pk}',
                driver=driver,
                terminal=terminal,
                trip_type=entry.trip_type,
                total_fare=entry.computed_fare,
            )
            dispatch.passenger_entries.add(entry)
            entry.status = QueueStatus.CALLED
            entry.called_at = timezone.now()
            entry.save(update_fields=['status', 'called_at'])
            driver.status = DriverStatus.ASSIGNED
            driver.save(update_fields=['status'])

        record_audit(
            request,
            'Manual Override',
            f'Priority override assigned {ticket_code} to {driver.body_number}.',
            terminal=terminal,
            reason=reason,
        )
        from .dispatch_service import broadcast_board_update
        broadcast_board_update(terminal.id)
        return Response({
            'id': dispatch.id,
            'dispatch_number': dispatch.dispatch_number,
            'ticket_code': ticket_code,
            'body_number': driver.body_number,
        }, status=status.HTTP_201_CREATED)


class TicketQueueActionView(APIView):
    permission_classes = [IsTerminalAdmin]

    def post(self, request, action):
        terminal = get_object_or_404(Terminal, pk=request.data.get('terminal_id'), is_active=True)
        ticket_code = str(request.data.get('queue_number', '')).strip().upper()
        entry = get_object_or_404(
            PassengerQueueEntry.objects.filter(terminal=terminal, status=QueueStatus.WAITING),
            queue_number=ticket_code,
        )

        if action == 'remove':
            entry.status = QueueStatus.CANCELLED
            entry.save(update_fields=['status'])
            action_label = 'Queue Removal / No-Show'
            details = f'Removed {ticket_code} from the waiting queue.'
        elif action == 'promote':
            queue = PassengerQueueEntry.objects.filter(
                terminal=terminal,
                trip_type=entry.trip_type,
                status=QueueStatus.WAITING,
            ).order_by('joined_at')
            current_index = next((index for index, item in enumerate(queue) if item.pk == entry.pk), None)
            if current_index is None or current_index == 0:
                return Response({'status': 'already_first'}, status=status.HTTP_200_OK)
            previous = queue[current_index - 1]
            entry.joined_at = previous.joined_at - timedelta(microseconds=1)
            entry.save(update_fields=['joined_at'])
            action_label = 'Manual Queue Promotion'
            details = f'Promoted {ticket_code} by one FIFO position.'
        else:
            return Response({'error': 'Unsupported ticket action.'}, status=status.HTTP_400_BAD_REQUEST)

        record_audit(
            request,
            action_label,
            details,
            terminal=terminal,
            reason=str(request.data.get('reason', '')).strip(),
        )
        from .dispatch_service import broadcast_board_update
        broadcast_board_update(terminal.id)
        return Response({'status': action_label.lower().replace(' ', '_'), 'queue_number': ticket_code})
