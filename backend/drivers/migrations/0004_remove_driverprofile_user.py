from django.db import migrations


class Migration(migrations.Migration):

    dependencies = [
        ('drivers', '0003_admin_managed_driver_profiles'),
    ]

    operations = [
        migrations.RemoveField(
            model_name='driverprofile',
            name='user',
        ),
    ]
