from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from django.shortcuts import get_object_or_404
from .models import Terminal, DestinationZone
from .serializers import TerminalSerializer, DestinationZoneSerializer
from trips.models import PassengerQueueEntry, TripDispatch
from accounts.permissions import IsTerminalAdmin

class TerminalListView(generics.ListCreateAPIView):
    queryset = Terminal.objects.filter(is_active=True)
    serializer_class = TerminalSerializer

    def get_permissions(self):
        permission = permissions.AllowAny if self.request.method == 'GET' else IsTerminalAdmin
        return [permission()]

class TerminalDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Terminal.objects.all()
    serializer_class = TerminalSerializer
    lookup_field = 'code'
    def get_permissions(self):
        permission = permissions.AllowAny if self.request.method == 'GET' else IsTerminalAdmin
        return [permission()]

class DestinationZoneListCreateView(generics.ListCreateAPIView):
    serializer_class = DestinationZoneSerializer

    def get_permissions(self):
        permission = permissions.AllowAny if self.request.method == 'GET' else IsTerminalAdmin
        return [permission()]

    def get_queryset(self):
        terminal_id = self.request.query_params.get('terminal')
        if terminal_id:
            return DestinationZone.objects.filter(terminal_id=terminal_id, is_active=True)
        return DestinationZone.objects.filter(is_active=True)

class PublicBoardSnapshotView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request, code):
        try:
            terminal = Terminal.objects.get(code=code, is_active=True)
        except Terminal.DoesNotExist:
            return Response({'error': 'Terminal not found'}, status=status.HTTP_404_NOT_FOUND)

        return Response(build_public_board_snapshot(terminal))


class TerminalQueueSnapshotView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request, terminal_id):
        terminal = get_object_or_404(Terminal, id=terminal_id, is_active=True)
        return Response(build_public_board_snapshot(terminal))


def build_public_board_snapshot(terminal):
    active_dispatches = TripDispatch.objects.filter(
        terminal=terminal,
        departed_at__isnull=True,
        completed_at__isnull=True,
        passenger_entries__status='CALLED',
    ).distinct().order_by('-dispatched_at')[:5]

    boarding_list = []
    for index, dispatch in enumerate(active_dispatches, 1):
        boarding_list.append({
            'id': dispatch.id,
            'bay_number': index,
            'dispatch_number': dispatch.dispatch_number,
            'trip_type': dispatch.trip_type,
            'body_number': dispatch.driver.body_number,
            'plate_number': dispatch.driver.plate_number,
            'driver_name': dispatch.driver.driver_name,
            'queue_numbers': list(dispatch.passenger_entries.filter(status='CALLED').values_list('queue_number', flat=True)),
            'dispatched_at': dispatch.dispatched_at.isoformat(),
        })

    waiting_regular = PassengerQueueEntry.objects.filter(
        terminal=terminal, trip_type='REGULAR', status='WAITING'
    ).order_by('joined_at')
    waiting_special = PassengerQueueEntry.objects.filter(
        terminal=terminal, trip_type='SPECIAL', status='WAITING'
    ).order_by('joined_at')
    drivers_in_queue = terminal.drivers.filter(
        status='QUEUED', is_suspended=False
    ).order_by('queue_entered_at')

    return {
        'terminal': {
            'id': terminal.id,
            'name': terminal.name,
            'code': terminal.code,
            'address': terminal.address,
            'regular_capacity': terminal.regular_capacity_per_tricycle,
        },
        'now_boarding': boarding_list,
        'upcoming_regular': list(waiting_regular.values_list('queue_number', flat=True)[:10]),
        'upcoming_special': list(waiting_special.values_list('queue_number', flat=True)[:10]),
        'drivers_in_queue': [
            {
                'body_number': driver.body_number,
                'plate_number': driver.plate_number,
                'driver_name': driver.driver_name,
                'rating': float(driver.rating),
            }
            for driver in drivers_in_queue
        ],
        'waiting_regular_count': waiting_regular.count(),
        'waiting_special_count': waiting_special.count(),
        'available_drivers_count': drivers_in_queue.count(),
    }
