"""A small cache-based rate limit for website forms (the API uses DRF throttling)."""

from functools import wraps

from django.core.cache import cache
from django.shortcuts import render


def client_ip(request):
    return request.META.get('REMOTE_ADDR', 'unknown')


def rate_limit(key, limit, seconds=60):
    """Allow `limit` POST requests per `seconds` from one IP to the wrapped view."""

    def decorator(view):
        @wraps(view)
        def wrapped(request, *args, **kwargs):
            if request.method == 'POST':
                cache_key = f'ratelimit:{key}:{client_ip(request)}'
                cache.add(cache_key, 0, seconds)
                try:
                    count = cache.incr(cache_key)
                except ValueError:
                    cache.set(cache_key, 1, seconds)
                    count = 1
                if count > limit:
                    return render(request, 'web/pages/too_many.html', {'seconds': seconds}, status=429)
            return view(request, *args, **kwargs)

        return wrapped

    return decorator
