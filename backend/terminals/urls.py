from django.urls import path
from .views import (
    TerminalListView,
    TerminalDetailView,
    DestinationZoneListCreateView,
    PublicBoardSnapshotView,
    TerminalQueueSnapshotView,
)
from .admin_views import (
    AuditLogCSVView,
    AuditLogListView,
    FareMatrixPublishView,
    FareMatrixView,
    AdminOverviewView,
)

urlpatterns = [
    path('fares/', FareMatrixView.as_view(), name='fare_matrix'),
    path('fares/publish/', FareMatrixPublishView.as_view(), name='fare_matrix_publish'),
    path('admin/overview/', AdminOverviewView.as_view(), name='admin_overview'),
    path('audit-logs/', AuditLogListView.as_view(), name='audit_logs'),
    path('audit-logs/export/', AuditLogCSVView.as_view(), name='audit_logs_export'),
    path('terminals/', TerminalListView.as_view(), name='terminal_list'),
    path('terminals/<int:terminal_id>/queue/', TerminalQueueSnapshotView.as_view(), name='terminal_queue_snapshot'),
    path('terminals/<slug:code>/', TerminalDetailView.as_view(), name='terminal_detail'),
    path('destinations/', DestinationZoneListCreateView.as_view(), name='destinations_list'),
    path('public/board/<slug:code>/', PublicBoardSnapshotView.as_view(), name='public_board_snapshot'),
]
