"""Issue and check the 6-digit email codes used to verify an email and to reset a password."""

import hashlib
import hmac
import secrets
from datetime import timedelta

from django.conf import settings
from django.core.mail import send_mail
from django.utils import timezone
from rest_framework.exceptions import Throttled, ValidationError

from .models import EmailCode

SUBJECTS = {
    EmailCode.Purpose.VERIFY_EMAIL: 'Your Cartora verification code',
    EmailCode.Purpose.RESET_PASSWORD: 'Your Cartora password reset code',
}


def _hash(code):
    return hmac.new(settings.SECRET_KEY.encode(), code.encode(), hashlib.sha256).hexdigest()


def _open_codes(user, purpose):
    return EmailCode.objects.filter(user=user, purpose=purpose, used_at__isnull=True)


def issue_code(user, purpose):
    """Send a new code, replacing any open one. Refuse while the resend cooldown runs."""
    now = timezone.now()
    latest = _open_codes(user, purpose).first()
    if latest:
        wait = settings.OTP_RESEND_SECONDS - (now - latest.created_at).total_seconds()
        if wait > 0:
            raise Throttled(wait=int(wait) + 1, detail=f'Please wait {int(wait) + 1} seconds before asking for a new code.')

    _open_codes(user, purpose).update(used_at=now)
    code = f'{secrets.randbelow(10**settings.OTP_LENGTH):0{settings.OTP_LENGTH}d}'
    EmailCode.objects.create(
        user=user,
        purpose=purpose,
        code_hash=_hash(code),
        expires_at=now + timedelta(minutes=settings.OTP_EXPIRY_MINUTES),
    )
    send_mail(
        SUBJECTS[purpose],
        f'Your code is {code}. It expires in {settings.OTP_EXPIRY_MINUTES} minutes.\n\n'
        'If you did not ask for it, you can ignore this email.',
        settings.DEFAULT_FROM_EMAIL,
        [user.email],
    )
    return code


def check_code(user, purpose, code):
    """Use up the open code if it matches; raise a field error otherwise."""
    entry = _open_codes(user, purpose).first()
    if entry is None or entry.is_expired:
        raise ValidationError({'code': ['This code has expired. Ask for a new one.']})
    if entry.attempts >= settings.OTP_MAX_ATTEMPTS:
        raise ValidationError({'code': ['Too many wrong tries. Ask for a new code.']})

    if not hmac.compare_digest(entry.code_hash, _hash(str(code))):
        entry.attempts += 1
        entry.save(update_fields=['attempts'])
        raise ValidationError({'code': ['This code is not correct.']})

    entry.used_at = timezone.now()
    entry.save(update_fields=['used_at'])
