"""
Phase 7 Integration Tests — Camera QR Boarding Verification
Tests for administrator ticket verification (POST /api/tickets/verify/)
"""
from django.test import TestCase
from django.contrib.auth import get_user_model
from django.urls import reverse

User = get_user_model()
from rest_framework.test import APIClient
from rest_framework import status
from decimal import Decimal

from terminals.models import Terminal, DestinationZone
from drivers.models import DriverProfile
from trips.models import PassengerQueueEntry, TripDispatch, QueueStatus, TripType


def _make_terminal():
    return Terminal.objects.get_or_create(
        code="TEST", defaults={"name": "Test Terminal", "is_active": True}
    )[0]


def _make_destination(terminal, km=3.0):
    return DestinationZone.objects.get_or_create(
        name="TestVille",
        defaults={"terminal": terminal, "distance_km": km, "is_active": True},
    )[0]


def _make_driver():
    terminal = _make_terminal()
    profile, _ = DriverProfile.objects.get_or_create(
        terminal=terminal,
        body_number="QR-001",
        defaults={
            "driver_name": "QR Driver",
            "license_number": "QR-LIC-001",
            "body_number": "QR-001",
            "plate_number": "QR-PLATE",
            "status": "QUEUED",
        },
    )
    return profile


def _make_passenger(username="pax_qr"):
    u, _ = User.objects.get_or_create(username=username)
    u.set_password("pass123")
    u.save()
    return u


def _make_entry(passenger_user, terminal, destination, token="TKT-ABCDEF123456", queue_number="R-001"):
    return PassengerQueueEntry.objects.create(
        user=passenger_user,
        terminal=terminal,
        destination=destination,
        trip_type=TripType.REGULAR,
        queue_number=queue_number,
        status=QueueStatus.WAITING,
        distance_km=destination.distance_km,
        computed_fare=Decimal("25.00"),
        is_discounted=False,
        ticket_qr_token=token,
    )


class ValidateBoardingTicketViewTests(TestCase):

    def setUp(self):
        self.client = APIClient()
        self.terminal = _make_terminal()
        self.destination = _make_destination(self.terminal)
        self.driver_profile = _make_driver()
        self.admin_user = User.objects.create_user(
            username='qr-admin',
            password='admin-pass',
            role='ADMIN',
            is_staff=True,
        )
        self.passenger_user = _make_passenger()
        self.TOKEN = "TKT-ABCDEF123456"
        self.entry = _make_entry(
            self.passenger_user, self.terminal, self.destination, token=self.TOKEN
        )
        # Create an active dispatch and link the entry
        self.dispatch = TripDispatch.objects.create(
            driver=self.driver_profile,
            terminal=self.terminal,
            trip_type=TripType.REGULAR,
            dispatch_number="TEST-DISPATCH-001",
            total_fare=Decimal("25.00"),
        )
        self.dispatch.passenger_entries.add(self.entry)

    def _auth(self, user):
        self.client.force_authenticate(user=user)

    # ------------------------------------------------------------------ #
    # Happy path                                                           #
    # ------------------------------------------------------------------ #

    def test_valid_token_marks_boarded(self):
        """POST with a valid token marks is_boarded=True and returns passenger data."""
        self._auth(self.admin_user)
        url = reverse("admin_ticket_verify")
        resp = self.client.post(url, {"ticket_token": self.TOKEN}, format="json")

        self.assertEqual(resp.status_code, status.HTTP_200_OK)
        data = resp.json()
        self.assertTrue(data["success"])
        self.assertFalse(data["was_already_boarded"])
        self.assertTrue(data["passenger"]["is_boarded"])
        self.assertEqual(data["passenger"]["queue_number"], "R-001")

        # DB must be updated
        self.entry.refresh_from_db()
        self.assertTrue(self.entry.is_boarded)
        self.assertIsNotNone(self.entry.boarded_at)

    def test_full_url_token_extracted(self):
        """If the QR encodes a full URL, extract just the token suffix."""
        self._auth(self.admin_user)
        url = reverse("admin_ticket_verify")
        full_url = f"https://pilago.example.com/verify/{self.TOKEN}"
        resp = self.client.post(url, {"ticket_token": full_url}, format="json")
        self.assertEqual(resp.status_code, status.HTTP_200_OK)
        self.assertTrue(resp.json()["success"])

    def test_already_boarded_returns_flag(self):
        """Scanning the same token twice sets was_already_boarded=True."""
        self._auth(self.admin_user)
        url = reverse("admin_ticket_verify")
        # First scan
        self.client.post(url, {"ticket_token": self.TOKEN}, format="json")
        # Second scan
        resp = self.client.post(url, {"ticket_token": self.TOKEN}, format="json")
        self.assertEqual(resp.status_code, status.HTTP_200_OK)
        data = resp.json()
        self.assertTrue(data["was_already_boarded"])

    # ------------------------------------------------------------------ #
    # Error cases                                                          #
    # ------------------------------------------------------------------ #

    def test_invalid_token_returns_404(self):
        """Unknown token → 404."""
        self._auth(self.admin_user)
        url = reverse("admin_ticket_verify")
        resp = self.client.post(url, {"ticket_token": "TKT-DOESNOTEXIST"}, format="json")
        self.assertEqual(resp.status_code, status.HTTP_404_NOT_FOUND)

    def test_missing_token_returns_400(self):
        """Empty/missing ticket_token → 400."""
        self._auth(self.admin_user)
        url = reverse("admin_ticket_verify")
        resp = self.client.post(url, {}, format="json")
        self.assertEqual(resp.status_code, status.HTTP_400_BAD_REQUEST)

    def test_unauthenticated_returns_401(self):
        """Unauthenticated requests are rejected."""
        url = reverse("admin_ticket_verify")
        resp = self.client.post(url, {"ticket_token": self.TOKEN}, format="json")
        self.assertEqual(resp.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_admin_can_scan_ticket_assigned_to_another_tricycle(self):
        """The administrator can verify boarding for any active dispatch."""
        other_pax = _make_passenger("pax_other")
        other_entry = _make_entry(
            other_pax, self.terminal, self.destination, token="TKT-ZZZZZZ000000", queue_number="R-002"
        )
        other_driver = DriverProfile.objects.create(
            driver_name='Other Driver',
            terminal=self.terminal,
            license_number='QR-LIC-002',
            body_number='QR-002',
            plate_number='QR-PLATE-2',
            status='ASSIGNED',
        )
        other_dispatch = TripDispatch.objects.create(
            driver=other_driver,
            terminal=self.terminal,
            trip_type=TripType.REGULAR,
            dispatch_number='TEST-DISPATCH-002',
            total_fare=Decimal('25.00'),
        )
        other_dispatch.passenger_entries.add(other_entry)

        self._auth(self.admin_user)
        url = reverse("admin_ticket_verify")
        resp = self.client.post(url, {"ticket_token": "TKT-ZZZZZZ000000"}, format="json")
        self.assertEqual(resp.status_code, status.HTTP_200_OK)
        other_entry.refresh_from_db()
        self.assertTrue(other_entry.is_boarded)

    def test_passenger_cannot_mark_ticket_boarded(self):
        passenger = User.objects.create_user(
            username='qr-passenger',
            password='passenger-pass',
            role='PASSENGER',
        )
        self._auth(passenger)

        url = reverse("admin_ticket_verify")
        resp = self.client.post(url, {"ticket_token": self.TOKEN}, format="json")
        self.assertEqual(resp.status_code, status.HTTP_403_FORBIDDEN)
        self.entry.refresh_from_db()
        self.assertFalse(self.entry.is_boarded)
