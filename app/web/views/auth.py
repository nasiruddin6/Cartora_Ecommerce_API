from django.contrib import messages
from django.contrib.auth import authenticate, get_user_model, login, logout
from django.db import transaction
from django.shortcuts import redirect, render
from django.urls import reverse
from django.views.decorators.http import require_POST
from rest_framework.exceptions import Throttled, ValidationError

from app.core.ratelimit import rate_limit
from app.users import otp
from app.users.models import EmailCode
from app.users.views import sign_out_everywhere

from ..forms import CodeForm, EmailForm, LoginForm, RegisterForm, ResetPasswordForm
from .helpers import error_text, safe_next

User = get_user_model()
VERIFY_KEY, RESET_KEY = 'verify_email', 'reset_email'


def after_login_url(request, user):
    if user.role == 'vendor' and not hasattr(user, 'vendor'):
        return reverse('web:vendor_apply')
    return safe_next(request, reverse('web:home'))


def send_code(request, user, purpose, quiet=False):
    try:
        otp.issue_code(user, purpose)
        return True
    except Throttled as exc:
        if not quiet:
            messages.info(request, error_text(exc))
        return False


@rate_limit('login', 10)
def login_view(request):
    if request.user.is_authenticated:
        return redirect('web:home')
    form = LoginForm(request.POST or None)
    if request.method == 'POST' and form.is_valid():
        email = form.cleaned_data['email'].lower()
        user = authenticate(request, email=email, password=form.cleaned_data['password'])
        if user is None:
            form.add_error(None, 'The email or password is not correct.')
        elif not user.is_verified:
            request.session[VERIFY_KEY] = user.email
            if send_code(request, user, EmailCode.Purpose.VERIFY_EMAIL, quiet=True):
                messages.info(request, f'Verify your email first. We sent a new code to {user.email}.')
            else:
                messages.info(request, 'Verify your email first. Use the code we sent you.')
            return redirect(f"{reverse('web:verify')}?next={safe_next(request, '')}")
        else:
            login(request, user)
            return redirect(after_login_url(request, user))
    return render(request, 'web/auth/login.html', {'form': form, 'next': request.GET.get('next', '')})


@rate_limit('register', 10)
def register_view(request):
    if request.user.is_authenticated:
        return redirect('web:home')
    initial = {'role': 'vendor'} if request.GET.get('role') == 'vendor' else None
    form = RegisterForm(request.POST or None, initial=initial)
    if request.method == 'POST' and form.is_valid():
        data = form.cleaned_data
        with transaction.atomic():
            user = User.objects.create_user(
                data['email'], data['password'], first_name=data['first_name'], last_name=data['last_name'], role=data['role']
            )
            otp.issue_code(user, EmailCode.Purpose.VERIFY_EMAIL)
        request.session[VERIFY_KEY] = user.email
        messages.success(request, f'Account created. We sent a 6-digit code to {user.email}.')
        return redirect('web:verify')
    return render(request, 'web/auth/register.html', {'form': form})


@rate_limit('verify', 10)
def verify_view(request):
    email = request.session.get(VERIFY_KEY)
    user = User.objects.filter(email=email, is_active=True).first() if email else None
    if user is None:
        messages.info(request, 'Sign in to verify your email.')
        return redirect('web:login')
    if user.is_verified:
        request.session.pop(VERIFY_KEY, None)
        return redirect('web:login')
    form = CodeForm(request.POST or None)
    if request.method == 'POST' and form.is_valid():
        try:
            otp.check_code(user, EmailCode.Purpose.VERIFY_EMAIL, form.cleaned_data['code'])
        except ValidationError as exc:
            form.add_error('code', error_text(exc))
        else:
            user.is_verified = True
            user.save(update_fields=['is_verified'])
            request.session.pop(VERIFY_KEY, None)
            login(request, user, backend='django.contrib.auth.backends.ModelBackend')
            messages.success(request, 'Your email is verified. Welcome to Cartora!')
            return redirect(after_login_url(request, user))
    return render(request, 'web/auth/verify.html', {'form': form, 'email': user.email, 'next': request.GET.get('next', '')})


@require_POST
@rate_limit('resend', 5)
def resend_view(request):
    purpose = request.POST.get('purpose', EmailCode.Purpose.VERIFY_EMAIL)
    key = RESET_KEY if purpose == EmailCode.Purpose.RESET_PASSWORD else VERIFY_KEY
    user = User.objects.filter(email=request.session.get(key) or '', is_active=True).first()
    if user and send_code(request, user, purpose):
        messages.success(request, f'We sent a new code to {user.email}.')
    target = 'web:reset_password' if key == RESET_KEY else 'web:verify'
    return redirect(target)


@rate_limit('forgot', 5)
def forgot_password_view(request):
    form = EmailForm(request.POST or None)
    if request.method == 'POST' and form.is_valid():
        email = form.cleaned_data['email'].lower()
        user = User.objects.filter(email=email, is_active=True).first()
        if user:
            send_code(request, user, EmailCode.Purpose.RESET_PASSWORD)
        # The same answer whether or not the account exists.
        request.session[RESET_KEY] = email
        messages.success(request, 'If an account uses this email, a reset code is on its way.')
        return redirect('web:reset_password')
    return render(request, 'web/auth/forgot_password.html', {'form': form})


@rate_limit('reset', 10)
def reset_password_view(request):
    email = request.session.get(RESET_KEY)
    if not email:
        return redirect('web:forgot_password')
    user = User.objects.filter(email=email, is_active=True).first()
    form = ResetPasswordForm(request.POST or None, user=user)
    if request.method == 'POST' and form.is_valid():
        try:
            if user is None:
                raise ValidationError({'code': ['This code is not correct.']})
            otp.check_code(user, EmailCode.Purpose.RESET_PASSWORD, form.cleaned_data['code'])
        except ValidationError as exc:
            form.add_error('code', error_text(exc))
        else:
            user.set_password(form.cleaned_data['new_password'])
            user.is_verified = True
            user.save(update_fields=['password', 'is_verified'])
            sign_out_everywhere(user)
            request.session.pop(RESET_KEY, None)
            messages.success(request, 'Your password was changed. Sign in with the new one.')
            return redirect('web:login')
    return render(request, 'web/auth/reset_password.html', {'form': form, 'email': email})


@require_POST
def logout_view(request):
    logout(request)
    messages.success(request, 'You are signed out.')
    return redirect('web:home')
