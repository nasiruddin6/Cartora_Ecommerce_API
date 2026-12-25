from django.http import Http404
from django.shortcuts import render

from ..content import FAQS, POLICIES


def about(request):
    return render(request, 'web/pages/about.html')


def faqs(request):
    return render(request, 'web/pages/faqs.html', {'faqs': FAQS})


def policy(request, key):
    page = POLICIES.get(key)
    if page is None:
        raise Http404
    return render(request, 'web/pages/policy.html', {'policy': page, 'key': key})


def not_found(request, exception=None):
    return render(request, 'web/pages/not_found.html', status=404)
