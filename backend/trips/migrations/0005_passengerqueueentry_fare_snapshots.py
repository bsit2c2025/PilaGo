from django.db import migrations, models


def backfill_per_passenger_fare(apps, schema_editor):
    PassengerQueueEntry = apps.get_model('trips', 'PassengerQueueEntry')
    for entry in PassengerQueueEntry.objects.all().iterator():
        party_size = entry.party_size or 1
        entry.per_passenger_fare = entry.computed_fare / party_size
        entry.save(update_fields=['per_passenger_fare'])


class Migration(migrations.Migration):

    dependencies = [
        ('trips', '0004_sync_ticket_and_dispatch_ids'),
    ]

    operations = [
        migrations.AddField(
            model_name='passengerqueueentry',
            name='per_passenger_fare',
            field=models.DecimalField(decimal_places=2, default=0, max_digits=6),
        ),
        migrations.RunPython(backfill_per_passenger_fare, migrations.RunPython.noop),
    ]
