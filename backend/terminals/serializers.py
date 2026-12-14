from rest_framework import serializers
from django.utils import timezone
from .models import AuditLog, Terminal, DestinationZone
from trips.fare_calculator import calculate_trip_fare

class DestinationZoneSerializer(serializers.ModelSerializer):
    terminal_name = serializers.CharField(source='terminal.name', read_only=True)
    terminal_code = serializers.CharField(source='terminal.code', read_only=True)
    shared_fare = serializers.SerializerMethodField()
    solo_fare = serializers.SerializerMethodField()

    class Meta:
        model = DestinationZone
        fields = [
            'id', 'terminal', 'terminal_name', 'terminal_code', 'name', 'distance_km',
            'base_fare_override', 'shared_fare_override', 'solo_fare_override',
            'shared_fare', 'solo_fare', 'is_active',
        ]

    def get_shared_fare(self, obj):
        return calculate_trip_fare(
            distance_km=obj.distance_km,
            trip_type='REGULAR',
            base_override=obj.base_fare_override,
            fare_override=obj.shared_fare_override,
        )['total_fare']

    def get_solo_fare(self, obj):
        return calculate_trip_fare(
            distance_km=obj.distance_km,
            trip_type='SPECIAL',
            base_override=obj.base_fare_override,
            fare_override=obj.solo_fare_override,
        )['total_fare']

class TerminalSerializer(serializers.ModelSerializer):
    destinations = DestinationZoneSerializer(many=True, read_only=True)
    waiting_passengers_count = serializers.SerializerMethodField()
    available_drivers_count = serializers.SerializerMethodField()
    average_wait_mins = serializers.SerializerMethodField()
    now_serving = serializers.SerializerMethodField()

    class Meta:
        model = Terminal
        fields = [
            'id', 'name', 'code', 'address', 'latitude', 'longitude',
            'qr_code_token', 'is_active', 'regular_capacity_per_tricycle',
            'destinations', 'waiting_passengers_count', 'available_drivers_count',
            'average_wait_mins', 'now_serving',
        ]

    def get_waiting_passengers_count(self, obj):
        return obj.passenger_queue.filter(status='WAITING').count()

    def get_available_drivers_count(self, obj):
        return obj.drivers.filter(status='QUEUED', is_suspended=False).count()

    def get_average_wait_mins(self, obj):
        waiting = obj.passenger_queue.filter(status='WAITING').only('joined_at')
        durations = [max(0, (timezone.now() - entry.joined_at).total_seconds()) for entry in waiting]
        return round(sum(durations) / len(durations) / 60, 1) if durations else 0

    def get_now_serving(self, obj):
        from trips.models import QueueStatus, TripDispatch
        dispatch = TripDispatch.objects.filter(
            terminal=obj,
            departed_at__isnull=True,
            completed_at__isnull=True,
            passenger_entries__status=QueueStatus.CALLED,
        ).order_by('-dispatched_at').first()
        if not dispatch:
            return '—'
        entry = dispatch.passenger_entries.filter(status=QueueStatus.CALLED).order_by('joined_at').first()
        return entry.queue_number if entry else '—'


class AuditLogSerializer(serializers.ModelSerializer):
    terminal_name = serializers.CharField(source='terminal.name', read_only=True, allow_null=True)

    class Meta:
        model = AuditLog
        fields = [
            'id', 'actor_name', 'actor_role', 'terminal', 'terminal_name', 'action_type',
            'details', 'reason', 'device_signature', 'created_at',
        ]
        read_only_fields = fields
