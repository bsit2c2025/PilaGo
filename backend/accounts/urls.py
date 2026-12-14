from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from .views import (
    CustomTokenObtainPairView,
    UserRegistrationView,
    UserProfileView,
    PendingDiscountListView,
    VerifyDiscountView,
    DiscountDecisionView,
    BatchApproveDiscountsView,
    CsrfTokenView,
    LogoutView,
)

urlpatterns = [
    path('auth/csrf/', CsrfTokenView.as_view(), name='csrf_token'),
    path('auth/login/', CustomTokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('auth/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('auth/logout/', LogoutView.as_view(), name='token_logout'),
    path('auth/register/', UserRegistrationView.as_view(), name='user_register'),
    path('users/profile/', UserProfileView.as_view(), name='user_profile'),
    path('admin/discounts/pending/', PendingDiscountListView.as_view(), name='pending_discounts'),
    path('admin/discounts/<int:pk>/verify/', VerifyDiscountView.as_view(), name='verify_discount'),
    path('discounts/', PendingDiscountListView.as_view(), name='discounts'),
    path('discounts/<int:pk>/approve/', DiscountDecisionView.as_view(), {'decision': 'approve'}, name='discount_approve'),
    path('discounts/<int:pk>/reject/', DiscountDecisionView.as_view(), {'decision': 'reject'}, name='discount_reject'),
    path('discounts/batch-approve/', BatchApproveDiscountsView.as_view(), name='discount_batch_approve'),
]
