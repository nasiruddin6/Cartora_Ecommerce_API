from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
from django.db import transaction
from drf_spectacular.utils import extend_schema
from rest_framework import generics, status
from rest_framework.exceptions import ValidationError
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.token_blacklist.models import BlacklistedToken, OutstandingToken
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from . import otp
from .models import EmailCode
from .serializers import (
    ChangePasswordSerializer,
    EmailSerializer,
    LoginSerializer,
    LogoutSerializer,
    MessageSerializer,
    PasswordResetConfirmSerializer,
    RegisterSerializer,
    ResendCodeSerializer,
    TokenPairSerializer,
    UserSerializer,
    VerifyEmailSerializer,
)

User = get_user_model()
TAG = ['Auth']


def token_pair(user, request):
    refresh = RefreshToken.for_user(user)
    return {'access': str(refresh.access_token), 'refresh': str(refresh), 'user': UserSerializer(user, context={'request': request}).data}


def sign_out_everywhere(user):
    for token in OutstandingToken.objects.filter(user=user):
        BlacklistedToken.objects.get_or_create(token=token)


class PublicView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []
    throttle_scope = 'auth'


@extend_schema(tags=TAG)
class RegisterView(PublicView):
    @extend_schema(request=RegisterSerializer, responses={201: MessageSerializer}, summary='Create an account and email a 6-digit code')
    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        with transaction.atomic():
            user = serializer.save()
            otp.issue_code(user, EmailCode.Purpose.VERIFY_EMAIL)
        return Response(
            {'detail': f'Account created. We sent a 6-digit code to {user.email}.'}, status=status.HTTP_201_CREATED
        )


@extend_schema(tags=TAG)
class VerifyEmailView(PublicView):
    throttle_scope = 'otp'

    @extend_schema(request=VerifyEmailSerializer, responses={200: TokenPairSerializer}, summary='Confirm the email code and sign in')
    def post(self, request):
        serializer = VerifyEmailSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = User.objects.filter(email=serializer.validated_data['email'], is_active=True).first()
        if user is None:
            raise ValidationError({'code': ['This code is not correct.']})
        if user.is_verified:
            raise ValidationError({'email': ['This email is already verified. Sign in instead.']})
        otp.check_code(user, EmailCode.Purpose.VERIFY_EMAIL, serializer.validated_data['code'])
        user.is_verified = True
        user.save(update_fields=['is_verified'])
        return Response(token_pair(user, request))


@extend_schema(tags=TAG)
class ResendCodeView(PublicView):
    throttle_scope = 'otp'

    @extend_schema(request=ResendCodeSerializer, responses={200: MessageSerializer}, summary='Send a new email code')
    def post(self, request):
        serializer = ResendCodeSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        purpose = serializer.validated_data['purpose']
        user = User.objects.filter(email=serializer.validated_data['email'], is_active=True).first()
        wants_verify = purpose == EmailCode.Purpose.VERIFY_EMAIL
        # Answer the same way whether or not the account exists, so emails cannot be probed.
        if user and not (wants_verify and user.is_verified):
            otp.issue_code(user, purpose)
        return Response({'detail': 'If the account exists, a new code is on its way.'})


@extend_schema(tags=TAG)
class LoginView(TokenObtainPairView):
    serializer_class = LoginSerializer
    throttle_scope = 'auth'

    @extend_schema(responses={200: TokenPairSerializer}, summary='Sign in with email and password')
    def post(self, request, *args, **kwargs):
        return super().post(request, *args, **kwargs)


@extend_schema(tags=TAG, summary='Get a new access token from a refresh token')
class RefreshView(TokenRefreshView):
    throttle_scope = 'auth'


@extend_schema(tags=TAG)
class LogoutView(APIView):
    @extend_schema(request=LogoutSerializer, responses={205: None}, summary='Sign out: blacklist the refresh token')
    def post(self, request):
        serializer = LogoutSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            token = RefreshToken(serializer.validated_data['refresh'])
        except TokenError:
            raise ValidationError({'refresh': ['This token is not valid or has expired.']}) from None
        if str(token.get('user_id')) != str(request.user.pk):
            raise ValidationError({'refresh': ['This token belongs to another account.']})
        token.blacklist()
        return Response(status=status.HTTP_205_RESET_CONTENT)


@extend_schema(tags=TAG)
class PasswordResetView(PublicView):
    @extend_schema(request=EmailSerializer, responses={200: MessageSerializer}, summary='Email a password reset code')
    def post(self, request):
        serializer = EmailSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = User.objects.filter(email=serializer.validated_data['email'], is_active=True).first()
        if user:
            otp.issue_code(user, EmailCode.Purpose.RESET_PASSWORD)
        return Response({'detail': 'If the account exists, a reset code is on its way.'})


@extend_schema(tags=TAG)
class PasswordResetConfirmView(PublicView):
    throttle_scope = 'otp'

    @extend_schema(request=PasswordResetConfirmSerializer, responses={200: MessageSerializer}, summary='Set a new password with the reset code')
    def post(self, request):
        serializer = PasswordResetConfirmSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        user = User.objects.filter(email=data['email'], is_active=True).first()
        if user is None:
            raise ValidationError({'code': ['This code has expired. Ask for a new one.']})
        try:
            validate_password(data['new_password'], user)
        except DjangoValidationError as exc:
            raise ValidationError({'new_password': list(exc.messages)}) from exc
        otp.check_code(user, EmailCode.Purpose.RESET_PASSWORD, data['code'])
        user.set_password(data['new_password'])
        user.is_verified = True  # the code proves the email belongs to them
        user.save(update_fields=['password', 'is_verified'])
        sign_out_everywhere(user)
        return Response({'detail': 'Your password was changed. Sign in with the new one.'})


@extend_schema(tags=['Account'])
class MeView(generics.RetrieveUpdateAPIView):
    serializer_class = UserSerializer
    parser_classes = [JSONParser, MultiPartParser, FormParser]
    http_method_names = ['get', 'patch', 'delete']

    def get_object(self):
        return self.request.user

    @extend_schema(summary='Delete my account (deactivates it and signs out everywhere)')
    def delete(self, request):
        user = request.user
        user.is_active = False
        user.save(update_fields=['is_active'])
        sign_out_everywhere(user)
        return Response(status=status.HTTP_204_NO_CONTENT)


@extend_schema(tags=['Account'])
class ChangePasswordView(APIView):
    @extend_schema(request=ChangePasswordSerializer, responses={200: MessageSerializer}, summary='Change my password')
    def post(self, request):
        serializer = ChangePasswordSerializer(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)
        request.user.set_password(serializer.validated_data['new_password'])
        request.user.save(update_fields=['password'])
        sign_out_everywhere(request.user)
        return Response({'detail': 'Password changed. Sign in again with the new password.'})
