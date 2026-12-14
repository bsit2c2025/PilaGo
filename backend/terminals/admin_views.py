import csv
from datetime import timedelta
from decimal import Decimal

from django.contrib.auth import get_user_model
from django.db.models import Sum
from django.http import HttpResponse
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from .audit import record_audit
from accounts.models import DiscountReviewStatus
from drivers.models import DriverProfile
from trips.models import PassengerQueueEntry, QueueStatus, TripDispatch
from .models import AuditLog, DestinationZone, Terminal

User = get_user_model()
from .serializers import AuditLogSerializer, DestinationZoneSerializer
from accounts.permissions import IsTerminalAdmin


class FareMatrixView(APIView):
    def get_permissions(self):
        permission = permissions.AllowAny if self.request.method == 'GET' else IsTerminalAdmin
        return [permission()]

    def get(self, request):
        queryset = DestinationZone.objects.filter(is_active=True).select_related('terminal')
        terminal_code = request.query_params.get('terminal')
        if terminal_code:
            queryset = queryset.filter(terminal__code=terminal_code)
        latest_publish = AuditLog.objects.filter(action_type='Fare Matrix Published').first()
        return Response({
            'results': DestinationZoneSerializer(queryset, many=True).data,
            'last_published_at': latest_publish.created_at if latest_publish else None,
        })

    def post(self, request):
        payload = request.data.copy()
        if 'terminal_id' in payload and 'terminal' not in payload:
            payload['terminal'] = payload.pop('terminal_id')
        if 'shared_fare' in payload and 'shared_fare_override' not in payload:
            payload['shared_fare_override'] = payload.pop('shared_fare')
        if 'solo_fare' in payload and 'solo_fare_override' not in payload:
            payload['solo_fare_override'] = payload.pop('solo_fare')
        serializer = DestinationZoneSerializer(data=payload)
        serializer.is_valid(raise_exception=True)
        zone = serializer.save()
        record_audit(
            request,
            'Fare Matrix Edit',
            f'Added fare zone {zone.name} ({zone.distance_km} km).',
            terminal=zone.terminal,
        )
        return Response(DestinationZoneSerializer(zone).data, status=status.HTTP_201_CREATED)

    def patch(self, request):
        changes = request.data if isinstance(request.data, list) else [request.data]
        updated = []
        touched_terminals = set()
        for change in changes:
            zone = get_object_or_404(DestinationZone.objects.select_related('terminal'), pk=change.get('id'))
            payload = change.copy()
            payload.pop('id', None)
            if 'shared_fare' in payload:
                payload['shared_fare_override'] = payload.pop('shared_fare')
            if 'solo_fare' in payload:
                payload['solo_fare_override'] = payload.pop('solo_fare')
            serializer = DestinationZoneSerializer(zone, data=payload, partial=True)
            serializer.is_valid(raise_exception=True)
            updated_zone = serializer.save()
            updated.append(DestinationZoneSerializer(updated_zone).data)
            touched_terminals.add(updated_zone.terminal)

        if updated:
            names = ', '.join(item['name'] for item in updated)
            record_audit(
                request,
                'Fare Matrix Edit',
                f'Updated fares for {len(updated)} zone(s): {names}.',
                terminal=next(iter(touched_terminals)) if len(touched_terminals) == 1 else None,
            )
        return Response(updated)


class FareMatrixPublishView(APIView):
    permission_classes = [IsTerminalAdmin]

    def post(self, request):
        reason = str(request.data.get('reason', '')).strip()
        record = record_audit(
            request,
            'Fare Matrix Published',
            f'Published {DestinationZone.objects.filter(is_active=True).count()} active fare zones.',
            reason=reason,
        )
        return Response({'published_at': record.created_at, 'status': 'published'})


class AuditLogListView(APIView):
    permission_classes = [IsTerminalAdmin]

    def get(self, request):
        queryset = AuditLog.objects.select_related('terminal')
        action_type = request.query_params.get('action_type')
        terminal_code = request.query_params.get('terminal')
        if action_type:
            queryset = queryset.filter(action_type=action_type)
        if terminal_code:
            queryset = queryset.filter(terminal__code=terminal_code)
        return Response(AuditLogSerializer(queryset[:500], many=True).data)


class AuditLogCSVView(APIView):
    permission_classes = [IsTerminalAdmin]

    def get(self, request):
        queryset = AuditLog.objects.select_related('terminal')
        action_type = request.query_params.get('action_type')
        terminal_code = request.query_params.get('terminal')
        if action_type:
            queryset = queryset.filter(action_type=action_type)
        if terminal_code:
            queryset = queryset.filter(terminal__code=terminal_code)

        response = HttpResponse(content_type='text/csv; charset=utf-8')
        response['Content-Disposition'] = 'attachment; filename="pilago-audit-logs.csv"'
        writer = csv.writer(response)
        writer.writerow([
            'Timestamp', 'Actor', 'Role', 'Terminal', 'Action', 'Details', 'Reason',
            'Device Signature',
        ])
        for entry in queryset.iterator():
            writer.writerow([
                entry.created_at.isoformat(),
                entry.actor_name,
                entry.actor_role,
                entry.terminal.name if entry.terminal else '',
                entry.action_type,
                entry.details,
                entry.reason,
                entry.device_signature,
            ])
        return response


class AdminOverviewView(APIView):
    permission_classes = [IsTerminalAdmin]

    def get(self, request):
        terminal_code = request.query_params.get('terminal')
        terminal = None
        if terminal_code:
            terminal = get_object_or_404(Terminal, code=terminal_code, is_active=True)

        fleet = DriverProfile.objects.all()
        queue = PassengerQueueEntry.objects.all()
        dispatches = TripDispatch.objects.all()
        if terminal:
            fleet = fleet.filter(terminal=terminal)
            queue = queue.filter(terminal=terminal)
            dispatches = dispatches.filter(terminal=terminal)

        today = timezone.localdate()
        waiting = queue.filter(status=QueueStatus.WAITING)
        called_today = queue.filter(called_at__date=today).exclude(called_at__isnull=True)
        wait_seconds = [
            (entry.called_at - entry.joined_at).total_seconds()
            for entry in called_today.only('joined_at', 'called_at')
            if entry.called_at and entry.joined_at
        ]
        average_wait = round(sum(wait_seconds) / len(wait_seconds) / 60, 1) if wait_seconds else 0

        local_now = timezone.localtime()
        current_hour = local_now.replace(minute=0, second=0, microsecond=0)
        first_hour = current_hour - timedelta(hours=7)
        hourly_metrics = []
        for hour_offset in range(8):
            hour_start = first_hour + timedelta(hours=hour_offset)
            hour_end = hour_start + timedelta(hours=1)
            hour_dispatches = dispatches.filter(dispatched_at__gte=hour_start, dispatched_at__lt=hour_end)
            count = hour_dispatches.count()
            revenue = hour_dispatches.aggregate(total=Sum('total_fare'))['total'] or Decimal('0.00')
            hourly_metrics.append({
                'hour': timezone.localtime(hour_start).strftime('%I %p'),
                'dispatches': count,
                'revenue': float(revenue),
            })

        discount_claims = User.objects.exclude(discount_type='NONE')
        return Response({
            'active_tricycles': fleet.filter(is_suspended=False).count(),
            'queued_tricycles': fleet.filter(is_suspended=False, status='QUEUED').count(),
            'waiting_passengers': waiting.count(),
            'pending_discounts': discount_claims.filter(
                discount_review_status=DiscountReviewStatus.PENDING
            ).count(),
            'approved_discounts': discount_claims.filter(
                discount_review_status=DiscountReviewStatus.APPROVED
            ).count(),
            'passengers_served': queue.filter(
                status__in=[QueueStatus.IN_TRANSIT, QueueStatus.COMPLETED],
                joined_at__date=today,
            ).count(),
            'average_wait_mins': average_wait,
            'hourly_metrics': hourly_metrics,
        })
