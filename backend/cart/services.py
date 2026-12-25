from django.db import transaction
from rest_framework.exceptions import ValidationError

from .models import MAX_QUANTITY, Cart, CartItem


def check_purchasable(user, product, variant):
    """Raise a field error if this product (and variant) cannot go in the user's cart.
    Returns the variant to store (None for products without variants)."""
    if not (product.is_active and product.vendor.is_approved and product.category.is_active):
        raise ValidationError({'product': ['This product is not available.']})
    if product.vendor.user_id == user.pk:
        raise ValidationError({'product': ['You cannot buy your own product.']})
    if not product.has_variants:
        return None
    if variant is None:
        raise ValidationError({'variant': ['Choose an option, such as a size.']})
    if variant.product_id != product.pk or not variant.is_active:
        raise ValidationError({'variant': ['This option does not belong to the product.']})
    return variant


def check_stock(item, quantity):
    stock = item.available_stock
    if quantity > stock:
        raise ValidationError({'quantity': [f'Only {stock} left in stock.' if stock else 'This item is out of stock.']})


@transaction.atomic
def add_to_cart(user, product, variant, quantity):
    variant = check_purchasable(user, product, variant)
    cart = Cart.objects.get_or_create(user=user)[0]
    item, _ = CartItem.objects.select_for_update().get_or_create(
        cart=cart, product=product, variant=variant, defaults={'quantity': 0}
    )
    total = item.quantity + quantity
    if total > MAX_QUANTITY:
        raise ValidationError({'quantity': [f'You can have at most {MAX_QUANTITY} of one item.']})
    check_stock(item, total)
    item.quantity = total
    item.save()
    return item


def set_quantity(item, quantity):
    if not 1 <= quantity <= MAX_QUANTITY:
        raise ValidationError({'quantity': [f'Choose between 1 and {MAX_QUANTITY}.']})
    check_stock(item, quantity)
    item.quantity = quantity
    item.save(update_fields=['quantity'])
    return item
