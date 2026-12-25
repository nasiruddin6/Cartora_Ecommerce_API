from django.conf import settings
from django.core.validators import MinValueValidator
from django.db import models
from django.db.models import Q

MAX_QUANTITY = 99


class Cart(models.Model):
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='cart')
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f'Cart of {self.user}'


class CartItem(models.Model):
    cart = models.ForeignKey(Cart, on_delete=models.CASCADE, related_name='items')
    product = models.ForeignKey('products.Product', on_delete=models.CASCADE, related_name='cart_items')
    variant = models.ForeignKey('products.ProductVariant', null=True, blank=True, on_delete=models.CASCADE, related_name='cart_items')
    quantity = models.PositiveIntegerField(default=1, validators=[MinValueValidator(1)])
    added_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['added_at']
        constraints = [
            models.UniqueConstraint(fields=['cart', 'product', 'variant'], condition=Q(variant__isnull=False), name='unique_cart_variant'),
            models.UniqueConstraint(fields=['cart', 'product'], condition=Q(variant__isnull=True), name='unique_cart_product'),
        ]

    def __str__(self):
        return f'{self.quantity} × {self.product}'

    @property
    def unit_price(self):
        return self.variant.sale_price if self.variant else self.product.sale_price()

    @property
    def line_total(self):
        return self.unit_price * self.quantity

    @property
    def available_stock(self):
        return self.variant.stock if self.variant else self.product.stock
