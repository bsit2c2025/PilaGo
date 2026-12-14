from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView
from django.db import transaction
from django.shortcuts import get_object_or_404
from django.utils import timezone
from .models import DriverProfile, DriverStatus
from .serializers import DriverFleetCreateSerializer, DriverProfileSerializer
from terminals.audit import record_audit
from accounts.permissions import IsTerminalAdmin
from trips.models import TripDispatch

class FleetListCreateView(APIView):
    permission_classes = [IsTerminalAdmin]

    def get(self, request):
        queryset = DriverProfile.objects.select_related('terminal').all()
        terminal_code = request.query_params.get('terminal')
        if terminal_code:
            queryset = queryset.filter(terminal__code=terminal_code)
        return Response(DriverProfileSerializer(queryset, many=True).data)

    def post(self, request):
        serializer = DriverFleetCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        profile = serializer.save()
        record_audit(
            request,
            'Fleet Registration',
            f'Registered tricycle {profile.body_number} ({profile.plate_number}) for {profile.driver_name}.',
            terminal=profile.terminal,
        )
        from trips.dispatch_service import broadcast_board_update
        broadcast_board_update(profile.terminal_id)
        return Response(DriverProfileSerializer(profile).data, status=status.HTTP_201_CREATED)

    def patch(self, request):
        ids = request.data.get('ids', [])
        action = request.data.get('action')
        if not ids or action not in {'checkin', 'suspend'}:
            return Response(
                {'error': 'Provide driver profile ids and action (checkin or suspend).'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        now = timezone.now()
        profiles = list(
            DriverProfile.objects.select_related('terminal').filter(id__in=ids)
        )
        if len(profiles) != len(set(ids)):
            return Response(
                {'error': 'One or more selected driver profiles no longer exist.'},
                status=status.HTTP_404_NOT_FOUND,
            )
        if action == 'checkin':
            unavailable = [
                profile.body_number
                for profile in profiles
                if profile.is_suspended
                or not profile.terminal
                or not profile.terminal.is_active
                or TripDispatch.objects.filter(
                    driver=profile,
                    completed_at__isnull=True,
                ).exists()
            ]
            if unavailable:
                return Response(
                    {
                        'error': 'These tricycles cannot check in because they are suspended, unassigned, or on an active trip: '
                        + ', '.join(unavailable)
                    },
                    status=status.HTTP_409_CONFLICT,
                )
        changed = []
        with transaction.atomic():
            for profile in profiles:
                if action == 'checkin':
                    profile.status = DriverStatus.QUEUED
                    profile.queue_entered_at = now
                else:
                    profile.is_suspended = True
                    profile.status = DriverStatus.PAUSED
                    profile.queue_entered_at = None
                profile.save()
                changed.append(profile)

        for terminal_id in {profile.terminal_id for profile in changed if profile.terminal_id}:
            from trips.dispatch_service import broadcast_board_update
            broadcast_board_update(terminal_id)

        terminal = changed[0].terminal if len({p.terminal_id for p in changed}) == 1 and changed else None
        record_audit(
            request,
            'Bulk FIFO Check-In' if action == 'checkin' else 'Driver Suspension',
            f'{action.title()} applied to {len(changed)} of {len(ids)} selected fleet unit(s).',
            terminal=terminal,
        )
        return Response(DriverProfileSerializer(changed, many=True).data)


class FleetDetailView(APIView):
    permission_classes = [IsTerminalAdmin]

    def patch(self, request, profile_id):
        profile = get_object_or_404(
            DriverProfile.objects.select_related('terminal'),
            pk=profile_id,
        )
        if 'is_suspended' in request.data:
            is_suspended = bool(request.data['is_suspended'])
            profile.is_suspended = is_suspended
            if is_suspended:
                profile.status = DriverStatus.PAUSED
                profile.queue_entered_at = None
            elif profile.status == DriverStatus.PAUSED:
                profile.status = DriverStatus.OFFLINE
            profile.save()
            record_audit(
                request,
                'Driver Suspension' if is_suspended else 'Driver Reinstated',
                f'{profile.body_number} ({profile.driver_name}) status changed to {"Suspended" if is_suspended else "Active"}.',
                terminal=profile.terminal,
                reason=str(request.data.get('reason', '')).strip(),
            )
        else:
            serializer = DriverProfileSerializer(profile, data=request.data, partial=True)
            serializer.is_valid(raise_exception=True)
            profile = serializer.save()

        if profile.terminal_id:
            from trips.dispatch_service import broadcast_board_update
            broadcast_board_update(profile.terminal_id)
        return Response(DriverProfileSerializer(profile).data)

    def delete(self, request, profile_id):
        profile = get_object_or_404(
            DriverProfile.objects.select_related('terminal'),
            pk=profile_id,
        )
        if TripDispatch.objects.filter(driver=profile).exists():
            return Response(
                {'error': 'This driver has trip history and cannot be deleted.'},
                status=status.HTTP_409_CONFLICT,
            )
        terminal_id = profile.terminal_id
        record_audit(
            request,
            'Driver Profile Deleted',
            f'Deleted tricycle {profile.body_number} ({profile.plate_number}) for {profile.driver_name}.',
            terminal=profile.terminal,
        )
        profile.delete()
        if terminal_id:
            from trips.dispatch_service import broadcast_board_update
            broadcast_board_update(terminal_id)
        return Response(status=status.HTTP_204_NO_CONTENT)


class FleetBatchActionView(FleetListCreateView):
    def post(self, request):
        return self.patch(request)
