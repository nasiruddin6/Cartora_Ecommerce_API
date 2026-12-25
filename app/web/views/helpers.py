from django.contrib import messages
from django.core.paginator import Paginator
from django.utils.http import url_has_allowed_host_and_scheme
from rest_framework.exceptions import Throttled, ValidationError

from app.wishlist.models import WishlistItem

PAGE_SIZE = 12


def paginate(request, queryset, size=PAGE_SIZE):
    return Paginator(queryset, size).get_page(request.GET.get('page'))


def wished_ids(request):
    if not request.user.is_authenticated:
        return set()
    return set(WishlistItem.objects.filter(user=request.user).values_list('product_id', flat=True))


def safe_next(request, fallback='/'):
    target = request.POST.get('next') or request.GET.get('next')
    if target and url_has_allowed_host_and_scheme(target, {request.get_host()}, require_https=request.is_secure()):
        return target
    return fallback


def error_text(exc):
    """Readable text from a DRF ValidationError or Throttled raised by a shared service."""
    if isinstance(exc, Throttled):
        return str(exc.detail)
    detail = exc.detail if isinstance(exc, ValidationError) else exc
    if isinstance(detail, dict):
        return ' '.join(error_text(v) for v in detail.values())
    if isinstance(detail, list):
        return ' '.join(error_text(v) for v in detail)
    return str(detail)


def flash_error(request, exc):
    messages.error(request, error_text(exc))
