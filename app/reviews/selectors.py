from django.db.models import Avg, Count


def rating_summary(product):
    """Average, count and how many reviews gave each number of stars."""
    stats = product.reviews.aggregate(average=Avg('rating'), count=Count('id'))
    stars = dict(product.reviews.order_by().values_list('rating').annotate(n=Count('id')))
    return {
        'average': round(stats['average'] or 0, 2),
        'count': stats['count'],
        'breakdown': {str(star): stars.get(star, 0) for star in (5, 4, 3, 2, 1)},
    }


def has_received(user, product):
    from app.orders.models import OrderItem

    return OrderItem.objects.filter(order__user=user, product=product, status=OrderItem.Status.DELIVERED).exists()
