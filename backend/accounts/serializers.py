from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from rest_framework.exceptions import AuthenticationFailed
from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
from .models import DiscountReviewStatus, UserRole

User = get_user_model()

class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    def validate(self, attrs):
        identifier = str(attrs.get(self.username_field, '')).strip()
        if identifier:
            matched_user = User.objects.filter(phone_number=identifier).first()
            if matched_user:
                attrs[self.username_field] = matched_user.get_username()
        data = super().validate(attrs)
        if self.user.role == UserRole.DRIVER:
            raise AuthenticationFailed(
                'Driver sign-in is disabled. Contact an administrator.'
            )
        data['user'] = {
            'id': self.user.id,
            'username': self.user.username,
            'email': self.user.email,
            'phone_number': self.user.phone_number,
            'full_name': self.user.get_full_name() or self.user.username,
            'role': self.user.role,
            'is_staff': self.user.is_staff,
            'is_superuser': self.user.is_superuser,
            'discount_type': self.user.discount_type,
            'is_discount_verified': self.user.is_discount_verified,
        }
        return data

class UserRegistrationSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)

    def validate_role(self, value):
        if value != UserRole.PASSENGER:
            raise serializers.ValidationError(
                'Public registration is limited to passenger accounts.'
            )
        return value

    def validate_password(self, value):
        user = User(
            username=self.initial_data.get('username', ''),
            first_name=self.initial_data.get('first_name', ''),
            last_name=self.initial_data.get('last_name', ''),
        )
        try:
            validate_password(value, user=user)
        except DjangoValidationError as error:
            raise serializers.ValidationError(error.messages) from error
        return value

    def validate(self, attrs):
        driver_fields = {'license_number', 'body_number', 'plate_number', 'terminal_id'}
        if driver_fields.intersection(self.initial_data):
            raise serializers.ValidationError(
                'Driver accounts must be created by an administrator.'
            )
        return attrs

    class Meta:
        model = User
        fields = [
            'id', 'username', 'email', 'phone_number', 'first_name', 'last_name',
            'role', 'discount_type', 'password',
        ]

    def create(self, validated_data):
        password = validated_data.pop('password')
        user = User.objects.create_user(password=password, **validated_data)
        if user.discount_type != 'NONE':
            user.discount_review_status = DiscountReviewStatus.PENDING
            user.save(update_fields=['discount_review_status'])
        return user

class UserProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = [
            'id', 'username', 'email', 'phone_number', 'first_name', 'last_name',
            'is_staff', 'is_superuser',
            'role', 'discount_type', 'discount_id_image', 'is_discount_verified',
            'discount_review_status', 'created_at'
        ]
        read_only_fields = [
            'id', 'username', 'is_staff', 'is_superuser', 'role',
            'is_discount_verified', 'discount_review_status', 'created_at',
        ]

    def update(self, instance, validated_data):
        discount_type = validated_data.get('discount_type', instance.discount_type)
        if discount_type != instance.discount_type and discount_type != 'NONE':
            validated_data['is_discount_verified'] = False
            validated_data['discount_review_status'] = DiscountReviewStatus.PENDING
        elif discount_type == 'NONE':
            validated_data['discount_review_status'] = DiscountReviewStatus.NONE
            validated_data['is_discount_verified'] = False
        return super().update(instance, validated_data)


class DiscountReviewSerializer(serializers.ModelSerializer):
    passenger_name = serializers.SerializerMethodField()
    category = serializers.CharField(source='discount_type', read_only=True)
    id_reference = serializers.CharField(source='username', read_only=True)
    submitted_at = serializers.DateTimeField(source='created_at', read_only=True)
    id_image_url = serializers.SerializerMethodField()
    review_status = serializers.CharField(source='discount_review_status', read_only=True)

    class Meta:
        model = User
        fields = [
            'id', 'passenger_name', 'category', 'id_reference', 'discount_id_image',
            'id_image_url', 'is_discount_verified', 'review_status', 'submitted_at',
        ]
        read_only_fields = fields

    def get_passenger_name(self, obj):
        return obj.get_full_name() or obj.username

    def get_id_image_url(self, obj):
        if not obj.discount_id_image:
            return None
        request = self.context.get('request')
        url = obj.discount_id_image.url
        return request.build_absolute_uri(url) if request else url
