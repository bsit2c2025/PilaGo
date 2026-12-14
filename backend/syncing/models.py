import uuid

from django.conf import settings
from django.db import models

from terminals.models import Terminal


class SyncCommand(models.Model):
    class Status(models.TextChoices):
        ACCEPTED = 'accepted', 'Accepted'
        FAILED = 'failed', 'Failed'
        CONFLICT = 'conflict', 'Conflict'

    command_id = models.UUIDField(unique=True)
    device_id = models.CharField(max_length=100)
    actor = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT)
    terminal = models.ForeignKey(Terminal, null=True, blank=True, on_delete=models.PROTECT)
    command_type = models.CharField(max_length=50)
    payload = models.JSONField(default=dict)
    client_created_at = models.DateTimeField(null=True, blank=True)
    received_at = models.DateTimeField(auto_now_add=True)
    status = models.CharField(max_length=12, choices=Status.choices)
    response = models.JSONField(default=dict)
    rejection_reason = models.TextField(blank=True)
    result_sequence = models.PositiveBigIntegerField(null=True, blank=True)

    class Meta:
        ordering = ['received_at', 'id']


class SyncChange(models.Model):
    sequence = models.BigAutoField(primary_key=True)
    command = models.ForeignKey(SyncCommand, on_delete=models.CASCADE, related_name='changes')
    terminal = models.ForeignKey(Terminal, null=True, blank=True, on_delete=models.SET_NULL)
    entity_type = models.CharField(max_length=40)
    entity_id = models.CharField(max_length=100)
    data = models.JSONField(default=dict)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['sequence']
