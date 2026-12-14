import uuid

import django.db.models.deletion
from django.db import migrations, models


def assign_client_ticket_ids(apps, schema_editor):
    PassengerQueueEntry = apps.get_model('trips', 'PassengerQueueEntry')
    for entry in PassengerQueueEntry.objects.filter(client_ticket_id__isnull=True).iterator():
        PassengerQueueEntry.objects.filter(pk=entry.pk).update(client_ticket_id=uuid.uuid4())


class Migration(migrations.Migration):
    dependencies = [
        ('terminals', '0002_destinationzone_shared_fare_override_and_more'),
        ('trips', '0003_passengerqueueentry_passenger_name_and_more'),
    ]

    operations = [
        migrations.AddField(
            model_name='passengerqueueentry',
            name='client_ticket_id',
            field=models.UUIDField(editable=False, null=True),
        ),
        migrations.AddField(
            model_name='passengerqueueentry',
            name='client_queue_number',
            field=models.CharField(blank=True, default='', max_length=80),
        ),
        migrations.AddField(
            model_name='tripdispatch',
            name='client_dispatch_id',
            field=models.CharField(blank=True, default='', max_length=80),
        ),
        migrations.RunPython(assign_client_ticket_ids, migrations.RunPython.noop),
        migrations.AlterField(
            model_name='passengerqueueentry',
            name='client_ticket_id',
            field=models.UUIDField(default=uuid.uuid4, editable=False, unique=True),
        ),
        migrations.AddConstraint(
            model_name='passengerqueueentry',
            constraint=models.UniqueConstraint(
                condition=~models.Q(('client_queue_number', '')),
                fields=('terminal', 'client_queue_number'),
                name='uniq_terminal_client_queue_number',
            ),
        ),
        migrations.AddConstraint(
            model_name='tripdispatch',
            constraint=models.UniqueConstraint(
                condition=~models.Q(('client_dispatch_id', '')),
                fields=('client_dispatch_id',),
                name='uniq_client_dispatch_id',
            ),
        ),
    ]
