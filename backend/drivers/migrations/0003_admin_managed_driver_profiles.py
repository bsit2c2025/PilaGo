from django.db import migrations, models
import django.db.models.deletion


def migrate_driver_profiles(apps, schema_editor):
    DriverProfile = apps.get_model('drivers', 'DriverProfile')
    User = apps.get_model('accounts', 'User')
    Terminal = apps.get_model('terminals', 'Terminal')

    sample_terminal = Terminal.objects.filter(code='sample-terminal').first()
    profiles = DriverProfile.objects.select_related('user').all()
    for profile in profiles.iterator():
        user = profile.user
        if user:
            profile.driver_name = (
                f'{user.first_name} {user.last_name}'.strip() or user.username
            )
            if (
                not profile.terminal_id
                and sample_terminal
                and user.username.startswith('sample-driver-')
            ):
                profile.terminal = sample_terminal
            profile.user = None
            profile.save(update_fields=['driver_name', 'terminal', 'user'])

    User.objects.filter(role='DRIVER').update(is_active=False)


class Migration(migrations.Migration):

    dependencies = [
        ('accounts', '0003_user_discount_review_status'),
        ('drivers', '0002_driverprofile_is_suspended'),
    ]

    operations = [
        migrations.AddField(
            model_name='driverprofile',
            name='driver_name',
            field=models.CharField(default='', max_length=150),
        ),
        migrations.AlterField(
            model_name='driverprofile',
            name='user',
            field=models.OneToOneField(
                blank=True,
                null=True,
                on_delete=django.db.models.deletion.SET_NULL,
                related_name='driver_profile',
                to='accounts.user',
            ),
        ),
        migrations.RunPython(migrate_driver_profiles, migrations.RunPython.noop),
        migrations.AlterField(
            model_name='driverprofile',
            name='driver_name',
            field=models.CharField(max_length=150),
        ),
    ]
