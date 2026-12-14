from decimal import Decimal
import os

from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand
from django.db import transaction

from drivers.models import DriverProfile, DriverStatus
from terminals.models import DestinationZone, Terminal
from trips.fare_calculator import calculate_trip_fare
from trips.models import PassengerQueueEntry, QueueStatus, TripDispatch, TripType


User = get_user_model()


class Command(BaseCommand):
    help = 'Create one terminal and synthetic data for local demonstrations.'

    def add_arguments(self, parser):
        parser.add_argument(
            '--reset',
            action='store_true',
            help='Delete only records belonging to the sample-terminal demo before reseeding.',
        )

    @transaction.atomic
    def handle(self, *args, **options):
        self.stdout.write('Loading synthetic PilaGo demonstration data...')

        if options['reset']:
            sample_terminal = Terminal.objects.filter(code='sample-terminal').first()
            if sample_terminal:
                TripDispatch.objects.filter(terminal=sample_terminal).delete()
                PassengerQueueEntry.objects.filter(terminal=sample_terminal).delete()
                DriverProfile.objects.filter(terminal=sample_terminal).delete()
                sample_terminal.delete()
            self.stdout.write('Reset existing sample-terminal records.')

        administrator = self._get_sample_user(
            'sample-admin',
            defaults={
                'first_name': 'Sample',
                'last_name': 'Administrator',
                'role': 'ADMIN',
                'is_staff': True,
                'is_superuser': True,
            },
        )
        demo_password = os.environ.get('DEMO_ADMIN_PASSWORD', '').strip()
        if demo_password:
            administrator.set_password(demo_password)
            administrator.save(update_fields=['password'])

        terminal, _ = Terminal.objects.get_or_create(
            code='sample-terminal',
            defaults={
                'name': 'Sample Terminal',
                'address': 'Sample terminal address',
                'regular_capacity_per_tricycle': 4,
            },
        )

        destinations = []
        for name, distance, shared_fare, solo_fare in (
            ('Sample Destination A', Decimal('1.50'), Decimal('18.00'), Decimal('55.00')),
            ('Sample Destination B', Decimal('3.00'), Decimal('24.00'), Decimal('70.00')),
            ('Sample Destination C', Decimal('4.50'), Decimal('30.00'), Decimal('90.00')),
        ):
            destination, _ = DestinationZone.objects.get_or_create(
                terminal=terminal,
                name=name,
                defaults={
                    'distance_km': distance,
                    'shared_fare_override': shared_fare,
                    'solo_fare_override': solo_fare,
                },
            )
            destination.distance_km = distance
            destination.shared_fare_override = shared_fare
            destination.solo_fare_override = solo_fare
            destination.save(update_fields=['distance_km', 'shared_fare_override', 'solo_fare_override'])
            destinations.append(destination)

        drivers = []
        for number in range(1, 4):
            suffix = f'{number:03d}'
            driver, _ = DriverProfile.objects.get_or_create(
                terminal=terminal,
                body_number=suffix,
                defaults={
                    'driver_name': f'Sample Driver {suffix}',
                    'license_number': f'SAMPLE-LICENSE-{suffix}',
                    'plate_number': f'SAMPLE-PLATE-{suffix}',
                    'status': DriverStatus.OFFLINE,
                },
            )
            update_fields = []
            if driver.terminal_id != terminal.id:
                driver.terminal = terminal
                update_fields.append('terminal')
            if (
                driver.status in {DriverStatus.ASSIGNED, DriverStatus.ON_TRIP}
                and not TripDispatch.objects.filter(
                    driver=driver,
                    completed_at__isnull=True,
                ).exists()
            ):
                driver.status = DriverStatus.OFFLINE
                driver.queue_entered_at = None
                update_fields.extend(['status', 'queue_entered_at'])
            if update_fields:
                driver.save(update_fields=update_fields)
            drivers.append(driver)

        ticket_subject = self._get_sample_user(
            'sample-ticket-subject',
            defaults={
                'first_name': '—',
                'role': 'PASSENGER',
                'is_active': False,
            },
        )
        destination = destinations[1]
        party_size = 2
        fare = calculate_trip_fare(
            distance_km=destination.distance_km,
            trip_type=TripType.REGULAR,
            base_override=destination.base_fare_override,
        )
        party_total = Decimal(str(fare['total_fare'])) * party_size
        PassengerQueueEntry.objects.get_or_create(
            terminal=terminal,
            queue_number='DEMO-001',
            defaults={
                'user': ticket_subject,
                'destination': destination,
                'trip_type': TripType.REGULAR,
                'party_size': party_size,
                'status': QueueStatus.WAITING,
                'distance_km': destination.distance_km,
                'is_discounted': False,
                'per_passenger_fare': Decimal(str(fare['total_fare'])),
                'computed_fare': party_total,
            },
        )

        self.stdout.write(
            self.style.SUCCESS(
                f'Created or retained 1 sample terminal, {len(destinations)} destinations, '
                f'{len(drivers)} drivers, and 1 ticket. Administrator: {administrator.username}.'
            )
        )
        self.stdout.write(
            'The sample administrator has no usable password. Set one with '
            '`python manage.py changepassword sample-admin` before signing in.'
        )

    @staticmethod
    def _get_sample_user(username, *, defaults):
        user, created = User.objects.get_or_create(username=username, defaults=defaults)
        if created:
            user.set_unusable_password()
            user.save(update_fields=['password'])
        return user
