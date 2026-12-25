from django.conf import settings

from app.cart.models import CartItem
from app.wishlist.models import WishlistItem

SITE = {
    'name': 'Cartora',
    'email': 'support@cartora.example',
    'phone': '(009) 5656 7890',
    'tagline': 'Shop premium designs, or have your own made by expert tailors from around the world.',
}


def site(request):
    """Shared values for every page: site details and the signed-in user's counts."""
    data = {'site': SITE, 'cart_count': 0, 'wishlist_count': 0,
            'shipping_fee': settings.SHIPPING_FEE, 'free_shipping_over': settings.FREE_SHIPPING_OVER}
    user = getattr(request, 'user', None)
    if user is not None and user.is_authenticated:
        data['cart_count'] = sum(CartItem.objects.filter(cart__user=user).values_list('quantity', flat=True))
        data['wishlist_count'] = WishlistItem.objects.filter(user=user).count()
    return data
