"""Querysets for the store: which products show, and the numbers shown with them."""

from django.db.models import (
    Avg, Case, Count, DecimalField, ExpressionWrapper, F, FloatField, IntegerField, OuterRef, Prefetch, Q, Subquery,
    Sum, Value, When,
)
from django.db.models.functions import Coalesce
from django.utils import timezone

from .models import Product, ProductVariant

MONEY = DecimalField(max_digits=10, decimal_places=2)


def discount_active_q(now=None, prefix=''):
    now = now or timezone.now()
    return (
        Q(**{f'{prefix}discount_percent__gt': 0})
        & (Q(**{f'{prefix}discount_starts_at__isnull': True}) | Q(**{f'{prefix}discount_starts_at__lte': now}))
        & (Q(**{f'{prefix}discount_ends_at__isnull': True}) | Q(**{f'{prefix}discount_ends_at__gt': now}))
    )


def with_stats(queryset):
    """Add final_price, available_stock, rating_avg, rating_count and sold_count to each product."""
    from app.orders.models import Order, OrderItem
    from app.reviews.models import Review

    reviews = Review.objects.filter(product=OuterRef('pk')).order_by().values('product')
    variants = ProductVariant.objects.filter(product=OuterRef('pk'), is_active=True).order_by().values('product')
    sold = (
        OrderItem.objects.filter(product=OuterRef('pk'))
        .exclude(status=OrderItem.Status.CANCELLED)
        .exclude(order__status__in=[Order.Status.PENDING_PAYMENT, Order.Status.CANCELLED])
        .order_by()
        .values('product')
    )
    return queryset.annotate(
        final_price=Case(
            When(discount_active_q(), then=ExpressionWrapper(F('price') * (100 - F('discount_percent')) / 100, output_field=MONEY)),
            default=F('price'),
            output_field=MONEY,
        ),
        variant_count=Coalesce(Subquery(variants.annotate(n=Count('id')).values('n'), output_field=IntegerField()), 0),
        variant_stock=Coalesce(Subquery(variants.annotate(s=Sum('stock')).values('s'), output_field=IntegerField()), 0),
        available_stock_db=Case(When(variant_count__gt=0, then=F('variant_stock')), default=F('stock'), output_field=IntegerField()),
        rating_avg=Coalesce(Subquery(reviews.annotate(a=Avg('rating')).values('a'), output_field=FloatField()), Value(0.0)),
        rating_count=Coalesce(Subquery(reviews.annotate(n=Count('id')).values('n'), output_field=IntegerField()), 0),
        sold_count=Coalesce(Subquery(sold.annotate(q=Sum('quantity')).values('q'), output_field=IntegerField()), 0),
    )


def with_relations(queryset):
    return queryset.select_related('vendor', 'category', 'brand').prefetch_related(
        'images',
        Prefetch('variants', queryset=ProductVariant.objects.order_by('id')),
        'attributes__attribute',
    )


def store_products():
    """Products shoppers can see: active, in an active category, from an approved vendor."""
    queryset = Product.objects.filter(is_active=True, category__is_active=True, vendor__status='approved')
    return with_relations(with_stats(queryset))
