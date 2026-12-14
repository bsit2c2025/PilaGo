import django.db.models.deletion
from django.conf import settings
from django.db import migrations, models


class Migration(migrations.Migration):
    initial = True

    dependencies = [
        ('terminals', '0002_destinationzone_shared_fare_override_and_more'),
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
    ]

    operations = [
        migrations.CreateModel(
            name='SyncCommand',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('command_id', models.UUIDField(unique=True)),
                ('device_id', models.CharField(max_length=100)),
                ('command_type', models.CharField(max_length=50)),
                ('payload', models.JSONField(default=dict)),
                ('client_created_at', models.DateTimeField(blank=True, null=True)),
                ('received_at', models.DateTimeField(auto_now_add=True)),
                ('status', models.CharField(choices=[('accepted', 'Accepted'), ('failed', 'Failed'), ('conflict', 'Conflict')], max_length=12)),
                ('response', models.JSONField(default=dict)),
                ('rejection_reason', models.TextField(blank=True)),
                ('result_sequence', models.PositiveBigIntegerField(blank=True, null=True)),
                ('actor', models.ForeignKey(on_delete=django.db.models.deletion.PROTECT, to=settings.AUTH_USER_MODEL)),
                ('terminal', models.ForeignKey(blank=True, null=True, on_delete=django.db.models.deletion.PROTECT, to='terminals.terminal')),
            ],
            options={'ordering': ['received_at', 'id']},
        ),
        migrations.CreateModel(
            name='SyncChange',
            fields=[
                ('sequence', models.BigAutoField(primary_key=True, serialize=False)),
                ('entity_type', models.CharField(max_length=40)),
                ('entity_id', models.CharField(max_length=100)),
                ('data', models.JSONField(default=dict)),
                ('created_at', models.DateTimeField(auto_now_add=True)),
                ('command', models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name='changes', to='syncing.synccommand')),
                ('terminal', models.ForeignKey(blank=True, null=True, on_delete=django.db.models.deletion.SET_NULL, to='terminals.terminal')),
            ],
            options={'ordering': ['sequence']},
        ),
    ]
