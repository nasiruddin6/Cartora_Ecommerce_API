from django.conf import settings
from django.db import models
from django.utils import timezone
from django.utils.crypto import get_random_string
from phonenumber_field.modelfields import PhoneNumberField


class Order(models.Model):
    class Status(models.TextChoices):
        PENDING_PAYMENT = 'pending_payment', 'Waiting for payment'
        CONFIRMED = 'confirmed', 'Confirmed'
        PROCESSING = 'processing', 'Processing'
        SHIPPED = 'shipped', 'Shipped'
        DELIVERED = 'delivered', 'Delivered'
        CANCELLED = 'cancelled', 'Cancelled'

    class PaymentStatus(models.TextChoices):
        UNPAID = 'unpaid', 'Unpaid'
        PAID = 'paid', 'Paid'
        REFUND_PENDING = 'refund_pending', 'Refund pending'
        REFUNDED = 'refunded', 'Refunded'

    class Delivery(models.TextChoices):
        DELIVERY = 'delivery', 'Home delivery'
        PICKUP = 'pickup', 'Pick up from the vendor'

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name='orders')
    order_number = models.CharField(max_length=24, unique=True, editable=False)
    status = models.CharField(max_length=16, choices=Status.choices, default=Status.PENDING_PAYMENT)
    payment_status = models.CharField(max_length=16, choices=PaymentStatus.choices, default=PaymentStatus.UNPAID)
    delivery_method = models.CharField(max_length=10, choices=Delivery.choices, default=Delivery.DELIVERY)

    full_name = models.CharField(max_length=120)
    phone = PhoneNumberField()
    address_line = models.CharField(max_length=255, blank=True)
    city = models.CharField(max_length=80, blank=True)
    postal_code = models.CharField(max_length=20, blank=True)
    country = models.CharField(max_length=60, blank=True)
    notes = models.CharField(max_length=500, blank=True)

    subtotal = models.DecimalField(max_digits=12, decimal_places=2)
    shipping_fee = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    total = models.DecimalField(max_digits=12, decimal_places=2)

    cancel_reason = models.CharField(max_length=500, blank=True)
    cancelled_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return self.order_number

    def save(self, *args, **kwargs):
        if not self.order_number:
            self.order_number = self._new_number()
        super().save(*args, **kwargs)

    @staticmethod
    def _new_number():
        day = timezone.now().strftime('%Y%m%d')
        while True:
            number = f'CRT-{day}-{get_random_string(6, "ABCDEFGHJKLMNPQRSTUVWXYZ23456789")}'
            if not Order.objects.filter(order_number=number).exists():
                return number


class OrderItem(models.Model):
    """One line of an order. Name, SKU, options and price are copied at checkout, so the order
    stays correct when the product changes or is deleted later."""

    class Status(models.TextChoices):
        PENDING = 'pending', 'Pending'
        PROCESSING = 'processing', 'Processing'
        SHIPPED = 'shipped', 'Shipped'
        DELIVERED = 'delivered', 'Delivered'
        CANCELLED = 'cancelled', 'Cancelled'

    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name='items')
    product = models.ForeignKey('products.Product', null=True, on_delete=models.SET_NULL, related_name='order_items')
    variant = models.ForeignKey('products.ProductVariant', null=True, blank=True, on_delete=models.SET_NULL, related_name='order_items')
    vendor = models.ForeignKey('vendors.Vendor', null=True, on_delete=models.SET_NULL, related_name='order_items')
    product_name = models.CharField(max_length=150)
    sku = models.CharField(max_length=80)
    variant_options = models.JSONField(default=dict, blank=True)
    unit_price = models.DecimalField(max_digits=10, decimal_places=2)
    quantity = models.PositiveIntegerField()
    line_total = models.DecimalField(max_digits=12, decimal_places=2)
    status = models.CharField(max_length=12, choices=Status.choices, default=Status.PENDING)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['id']

    def __str__(self):
        return f'{self.quantity} × {self.product_name} ({self.order})'
