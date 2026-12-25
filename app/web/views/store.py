from datetime import timedelta

from django.db.models import Count, Q
from django.shortcuts import get_object_or_404, render
from django.utils import timezone
from rest_framework.exceptions import ValidationError

from app.products.filters import filter_products
from app.products.models import Category
from app.products.selectors import discount_active_q, store_products
from app.reviews.models import Review
from app.reviews.selectors import rating_summary
from app.vendors.models import Vendor

from ..forms import ReviewForm
from .helpers import paginate, wished_ids

HERO_SLIDES = [
    ('Where Global Fashion Meets Modern Luxury.', 'Shop premium designs or create your own, and connect directly with expert tailors, all in one elegant platform.', 'linear-gradient(110deg, #3a0070, #57005f 55%, #8a0a45)'),
    ('Made to Measure, Made for You.', 'Pick a piece, share your size and style, and let the vendor finish it your way.', 'linear-gradient(110deg, #14306e, #3d0a7a 55%, #6d0078)'),
    ('Fresh Styles, Just Landed.', 'See the newest pieces from independent designers and find your next favourite look.', 'linear-gradient(110deg, #5a0055, #4a0a86 55%, #1c3f8f)'),
    ('Open Your Own Showroom.', 'Join as a vendor, show your craft and reach customers who value good design.', 'linear-gradient(110deg, #2a0a5e, #1a3a80 55%, #0c5a7a)'),
]
SORTS = [
    ('newest', 'Newest', '-created_at'),
    ('price_low', 'Price: low to high', 'final_price'),
    ('price_high', 'Price: high to low', '-final_price'),
    ('rating', 'Top rated', '-rating_avg'),
    ('popular', 'Best selling', '-sold_count'),
]
LISTS = {
    'hot_deals': {'title': 'Hot Deals', 'text': 'Discounts from vendors across Cartora.', 'banner': 'hot-deals'},
    'new_arrivals': {'title': 'New Arrivals', 'text': 'Pieces added in the last 30 days.', 'banner': 'new-arrivals'},
    'top_products': {'title': 'Top Products', 'text': 'What shoppers buy most.', 'banner': 'top-products'},
    'top_rated': {'title': 'Top Rated', 'text': 'The best reviewed pieces.', 'banner': 'top-vendors'},
}


def top_categories():
    return Category.objects.filter(is_active=True, parent__isnull=True).order_by('pk')


def home(request):
    products = store_products()
    return render(request, 'web/home.html', {
        'slides': HERO_SLIDES,
        'categories': top_categories(),
        'hot_deals': products.filter(discount_active_q()).order_by('-discount_percent')[:8],
        'new_arrivals': products.order_by('-created_at')[:8],
        'top_rated': products.filter(rating_count__gt=0).order_by('-rating_avg', '-rating_count')[:8],
        'wished': wished_ids(request),
    })


def product_list(request, kind=None):
    queryset = store_products()
    if kind == 'hot_deals':
        queryset = queryset.filter(discount_active_q())
    elif kind == 'new_arrivals':
        queryset = queryset.filter(created_at__gte=timezone.now() - timedelta(days=30))
    elif kind == 'top_products':
        queryset = queryset.filter(sold_count__gt=0)
    elif kind == 'top_rated':
        queryset = queryset.filter(rating_count__gt=0)

    invalid = False
    try:
        queryset = filter_products(queryset, request.GET)
    except ValidationError:
        invalid = True
    if search := request.GET.get('q', '').strip():
        queryset = queryset.filter(
            Q(name__icontains=search) | Q(description__icontains=search) | Q(vendor__shop_name__icontains=search)
            | Q(category__name__icontains=search) | Q(brand__name__icontains=search)
        )
    default_sort = {'top_products': 'popular', 'top_rated': 'rating'}.get(kind, 'newest')
    sort = request.GET.get('sort', default_sort)
    ordering = dict((key, field) for key, _, field in SORTS).get(sort, '-created_at')
    queryset = queryset.order_by(ordering, '-created_at')

    return render(request, 'web/shop/product_list.html', {
        'page_obj': paginate(request, queryset),
        'total': queryset.count(),
        'list': LISTS.get(kind),
        'kind': kind,
        'categories': top_categories(),
        'current_category': request.GET.get('category', ''),
        'sorts': SORTS,
        'sort': sort,
        'search': search,
        'invalid': invalid,
        'wished': wished_ids(request),
    })


def product_detail(request, slug):
    product = get_object_or_404(store_products(), slug=slug)
    reviews = Review.objects.filter(product=product).select_related('user')
    user = request.user
    can_review = user.is_authenticated and user.pk != product.vendor.user_id and not reviews.filter(user=user).exists()
    summary = rating_summary(product)
    bars = [(star, count, round(count * 100 / summary['count']) if summary['count'] else 0) for star, count in summary['breakdown'].items()]
    related = store_products().filter(category=product.category).exclude(pk=product.pk)[:4]
    if len(related) < 4:
        related = store_products().filter(vendor=product.vendor).exclude(pk=product.pk)[:4]
    return render(request, 'web/shop/product_detail.html', {
        'product': product,
        'variants': product.active_variants(),
        'summary': summary,
        'bars': bars,
        'reviews': reviews[:10],
        'review_form': ReviewForm() if can_review else None,
        'related': related,
        'wished': wished_ids(request),
    })


def vendor_list(request):
    vendors = Vendor.objects.filter(status=Vendor.Status.APPROVED).annotate(
        product_count=Count('products', filter=Q(products__is_active=True), distinct=True)
    )
    if search := request.GET.get('q', '').strip():
        vendors = vendors.filter(Q(shop_name__icontains=search) | Q(city__icontains=search) | Q(description__icontains=search))
    return render(request, 'web/shop/vendor_list.html', {'page_obj': paginate(request, vendors), 'search': search})


def vendor_detail(request, slug):
    vendor = get_object_or_404(Vendor, slug=slug, status=Vendor.Status.APPROVED)
    products = store_products().filter(vendor=vendor)
    return render(request, 'web/shop/vendor_detail.html', {
        'vendor': vendor, 'page_obj': paginate(request, products), 'total': products.count(), 'wished': wished_ids(request),
    })
