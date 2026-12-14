from rest_framework import serializers
from django.db.models import Sum
from django.utils import timezone
from .models import DriverProfile, DriverStatus

class DriverProfileSerializer(serializers.ModelSerializer):
    terminal_name = serializers.CharField(source='terminal.name', read_only=True, allow_null=True)
    terminal_code = serializers.CharField(source='terminal.code', read_only=True, allow_null=True)
    queue_position = serializers.SerializerMethodField()
    franchise_status = serializers.SerializerMethodField()
    trips_today = serializers.SerializerMethodField()
    gross_tally = serializers.SerializerMethodField()
    recent_trips = serializers.SerializerMethodField()
    active_dispatch_id = serializers.SerializerMethodField()

    class Meta:
        model = DriverProfile
        fields = [
            'id', 'driver_name', 'terminal', 'terminal_name', 'terminal_code',
            'license_number', 'body_number', 'plate_number', 'status',
            'is_suspended', 'franchise_status', 'queue_entered_at', 'rating',
            'queue_position', 'trips_today', 'gross_tally', 'recent_trips',
            'active_dispatch_id',
        ]
        read_only_fields = [
            'id', 'queue_entered_at', 'rating', 'queue_position',
            'franchise_status', 'trips_today', 'gross_tally', 'recent_trips',
            'active_dispatch_id',
        ]

    def validate_terminal(self, value):
        if value and not value.is_active:
            raise serializers.ValidationError('Select an active terminal.')
        return value

    def validate(self, attrs):
        terminal = attrs.get('terminal', getattr(self.instance, 'terminal', None))
        body_number = attrs.get('body_number', getattr(self.instance, 'body_number', None))
        if terminal and body_number and DriverProfile.objects.filter(
            terminal=terminal,
            body_number__iexact=body_number,
        ).exclude(pk=getattr(self.instance, 'pk', None)).exists():
            raise serializers.ValidationError({
                'body_number': 'This body number is already registered at the selected terminal.'
            })
        return attrs

    def get_queue_position(self, obj):
        if obj.status == DriverStatus.QUEUED and obj.terminal and not obj.is_suspended:
            ahead = DriverProfile.objects.filter(
                terminal=obj.terminal,
                status='QUEUED',
                is_suspended=False,
                queue_entered_at__lt=obj.queue_entered_at
            ).count()
            return ahead + 1 # 1-based index (e.g. #1 in line)
        return None

    def get_franchise_status(self, obj):
        return 'Suspended' if obj.is_suspended else 'Active'

    def get_trips_today(self, obj):
        from trips.models import TripDispatch
        return TripDispatch.objects.filter(
            driver=obj,
            dispatched_at__date=timezone.localdate(),
        ).count()

    def get_gross_tally(self, obj):
        from trips.models import TripDispatch
        total = TripDispatch.objects.filter(
            driver=obj,
            dispatched_at__date=timezone.localdate(),
        ).aggregate(total=Sum('total_fare'))['total']
        return float(total or 0)

    def get_recent_trips(self, obj):
        from trips.models import TripDispatch
        recent = TripDispatch.objects.filter(driver=obj).prefetch_related('passenger_entries__destination').order_by('-dispatched_at')[:3]
        trips = []
        for dispatch in recent:
            for entry in dispatch.passenger_entries.all():
                trips.append({
                    'time': timezone.localtime(dispatch.dispatched_at).strftime('%I:%M %p'),
                    'ticket': entry.queue_number,
                    'route': entry.destination.name,
                    'fare': float(entry.computed_fare),
                    'type': 'Solo' if entry.trip_type == 'SPECIAL' else f'Shared ({entry.party_size} pax)',
                })
        return trips[:5]

    def get_active_dispatch_id(self, obj):
        from trips.models import TripDispatch

        return TripDispatch.objects.filter(
            driver=obj,
            completed_at__isnull=True,
        ).values_list('id', flat=True).first()


class DriverFleetCreateSerializer(serializers.Serializer):
    body_number = serializers.CharField(max_length=20)
    plate_number = serializers.CharField(max_length=20)
    driver_name = serializers.CharField(max_length=150)
    terminal_id = serializers.IntegerField()
    license_number = serializers.CharField(max_length=50, required=False, allow_blank=True)

    def validate_terminal_id(self, value):
        from terminals.models import Terminal

        if not Terminal.objects.filter(pk=value, is_active=True).exists():
            raise serializers.ValidationError('Select an active terminal.')
        return value

    def validate(self, attrs):
        from terminals.models import Terminal

        body_number = attrs['body_number'].strip().upper()
        driver_name = attrs['driver_name'].strip()
        if not body_number or not attrs['plate_number'].strip() or not driver_name:
            raise serializers.ValidationError(
                'Driver name, body number, and plate number are required.'
            )
        terminal = Terminal.objects.get(pk=attrs['terminal_id'])
        if DriverProfile.objects.filter(terminal=terminal, body_number__iexact=body_number).exists():
            raise serializers.ValidationError({
                'body_number': 'This body number is already registered at the selected terminal.'
            })
        attrs['body_number'] = body_number
        attrs['plate_number'] = attrs['plate_number'].strip().upper()
        attrs['driver_name'] = driver_name
        attrs['license_number'] = attrs.get('license_number', '').strip() or 'PENDING'
        return attrs

    def create(self, validated_data):
        from terminals.models import Terminal

        terminal = Terminal.objects.get(pk=validated_data.pop('terminal_id'), is_active=True)
        return DriverProfile.objects.create(
            terminal=terminal,
            status=DriverStatus.OFFLINE,
            **validated_data,
        )
