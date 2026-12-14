from django.urls import path
from .views import (
    FleetListCreateView,
    FleetDetailView,
    FleetBatchActionView,
)

urlpatterns = [
    path('fleet/', FleetListCreateView.as_view(), name='fleet_list_create'),
    path('fleet/batch/', FleetBatchActionView.as_view(), name='fleet_batch_action'),
    path('fleet/<int:profile_id>/', FleetDetailView.as_view(), name='fleet_detail'),
]
