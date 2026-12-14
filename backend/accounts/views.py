from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.exceptions import TokenError
from django.contrib.auth import get_user_model
from django.shortcuts import get_object_or_404
from django.db import transaction
from django.middleware.csrf import get_token
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import ensure_csrf_cookie
from terminals.audit import record_audit
from .models import DiscountReviewStatus
from .permissions import IsTerminalAdmin
from .serializers import (
    CustomTokenObtainPairSerializer,
    UserRegistrationSerializer,
    UserProfileSerializer,
    DiscountReviewSerializer,
)

User = get_user_model()


@method_decorator(ensure_csrf_cookie, name='dispatch')
class CsrfTokenView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        return Response({'csrf_token': get_token(request)})

class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer

class LogoutView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        refresh_token = request.data.get('refresh')
        if not refresh_token:
            return Response(
                {'error': 'A refresh token is required.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        try:
            RefreshToken(refresh_token).blacklist()
        except (TokenError, AttributeError):
            return Response(
                {'error': 'The refresh token is invalid or already revoked.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        return Response({'status': 'logged_out'})

class UserRegistrationView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = UserRegistrationSerializer
    permission_classes = [permissions.AllowAny]

class UserProfileView(generics.RetrieveUpdateAPIView):
    serializer_class = UserProfileSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return self.request.user

class PendingDiscountListView(generics.ListAPIView):
    serializer_class = DiscountReviewSerializer
    permission_classes = [IsTerminalAdmin]

    def get_queryset(self):
        queryset = User.objects.exclude(discount_type='NONE')
        if self.request.path.endswith('/admin/discounts/pending/'):
            return queryset.filter(discount_review_status=DiscountReviewStatus.PENDING)
        status_filter = self.request.query_params.get('status')
        if status_filter:
            return queryset.filter(discount_review_status=status_filter.upper())
        return queryset.exclude(discount_review_status=DiscountReviewStatus.NONE)

class VerifyDiscountView(generics.UpdateAPIView):
    permission_classes = [IsTerminalAdmin]

    def patch(self, request, pk):
        try:
            user = User.objects.get(pk=pk)
            approved = request.data.get('approved', True)
            if approved:
                user.is_discount_verified = True
                user.discount_review_status = DiscountReviewStatus.APPROVED
            else:
                user.is_discount_verified = False
                user.discount_review_status = DiscountReviewStatus.REJECTED
            user.save()
            record_audit(
                request,
                'Discount Approval' if approved else 'Discount Rejected',
                f'{"Approved" if approved else "Rejected"} 20% {user.discount_type} discount for {user.get_full_name() or user.username}.',
            )
            return Response({'status': 'updated', 'is_discount_verified': user.is_discount_verified, 'discount_type': user.discount_type})
        except User.DoesNotExist:
            return Response({'error': 'User not found'}, status=status.HTTP_404_NOT_FOUND)


class DiscountDecisionView(APIView):
    permission_classes = [IsTerminalAdmin]

    def post(self, request, pk, decision):
        user = get_object_or_404(User, pk=pk)
        if user.discount_type == 'NONE':
            return Response({'error': 'This account has no pending discount claim.'}, status=status.HTTP_400_BAD_REQUEST)
        approved = decision == 'approve'
        user.is_discount_verified = approved
        user.discount_review_status = (
            DiscountReviewStatus.APPROVED if approved else DiscountReviewStatus.REJECTED
        )
        user.save()
        record_audit(
            request,
            'Discount Approval' if approved else 'Discount Rejected',
            f'{"Approved" if approved else "Rejected"} 20% {user.discount_type} discount for {user.get_full_name() or user.username}.',
            reason=str(request.data.get('reason', '')).strip(),
        )
        return Response(DiscountReviewSerializer(user).data)


class BatchApproveDiscountsView(APIView):
    permission_classes = [IsTerminalAdmin]

    def post(self, request):
        users = User.objects.filter(
            discount_type__in=['STUDENT', 'SENIOR', 'PWD'],
            is_discount_verified=False,
            discount_review_status=DiscountReviewStatus.PENDING,
        )
        requested_ids = request.data.get('ids')
        if requested_ids:
            users = users.filter(id__in=requested_ids)
        user_list = list(users)
        with transaction.atomic():
            users.update(
                is_discount_verified=True,
                discount_review_status=DiscountReviewStatus.APPROVED,
            )
        record_audit(
            request,
            'Batch Discount Approval',
            f'Batch approved {len(user_list)} pending statutory discount claim(s).',
            reason=str(request.data.get('reason', '')).strip(),
        )
        return Response({'approved_count': len(user_list)})
