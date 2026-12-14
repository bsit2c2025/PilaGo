from django.urls import path
from .views import (
    FareCalculateView,
    JoinQueueView,
    MyQueueStatusView,
    CancelQueueView,
    TripTicketDetailView,
    ValidateBoardingTicketView,
    TicketCreateView,
    AdminCallNextView,
    AdminDepartView,
    AdminCompleteTripView,
    AdminManualOverrideView,
    TicketQueueActionView,
)

urlpatterns = [
    path('tickets/', TicketCreateView.as_view(), name='ticket_create'),
    path('tickets/promote/', TicketQueueActionView.as_view(), {'action': 'promote'}, name='ticket_promote'),
    path('tickets/remove/', TicketQueueActionView.as_view(), {'action': 'remove'}, name='ticket_remove'),
    path('dispatch/call-next/', AdminCallNextView.as_view(), name='dispatch_call_next'),
    path('dispatch/manual-override/', AdminManualOverrideView.as_view(), name='dispatch_manual_override'),
    path('dispatch/<int:dispatch_id>/depart/', AdminDepartView.as_view(), name='dispatch_depart'),
    path('dispatch/<int:dispatch_id>/complete/', AdminCompleteTripView.as_view(), name='dispatch_complete'),
    path('tickets/verify/', ValidateBoardingTicketView.as_view(), name='admin_ticket_verify'),
    path('fare/calculate/', FareCalculateView.as_view(), name='fare_calculate'),
    path('queue/join/', JoinQueueView.as_view(), name='queue_join'),
    path('queue/my-status/', MyQueueStatusView.as_view(), name='queue_my_status'),
    path('queue/<int:entry_id>/cancel/', CancelQueueView.as_view(), name='queue_cancel'),
    path('trips/ticket/<str:token>/', TripTicketDetailView.as_view(), name='trip_ticket_detail'),
]
