from rest_framework import serializers


class SyncCommandEnvelopeSerializer(serializers.Serializer):
    command_id = serializers.UUIDField()
    device_id = serializers.CharField(max_length=100)
    actor_id = serializers.IntegerField()
    terminal_id = serializers.IntegerField(required=False, allow_null=True)
    command_type = serializers.CharField(max_length=50)
    client_created_at = serializers.DateTimeField(required=False, allow_null=True)
    payload = serializers.JSONField()


class SyncPushSerializer(serializers.Serializer):
    commands = SyncCommandEnvelopeSerializer(many=True, allow_empty=False, max_length=100)
