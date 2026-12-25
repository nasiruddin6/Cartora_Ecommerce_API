from rest_framework import serializers

from .models import Order, OrderItem


class OrderItemSerializer(serializers.ModelSerializer):
    vendor = serializers.CharField(source='vendor.shop_name', default=None)
    product_slug = serializers.CharField(source='product.slug', default=None)

    class Meta:
        model = OrderItem
        fields = [
            'id', 'product', 'product_slug', 'variant', 'vendor', 'product_name', 'sku', 'variant_options',
            'unit_price', 'quantity', 'line_total', 'status',
        ]


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    can_cancel = serializers.SerializerMethodField()

    class Meta:
        model = Order
        fields = [
            'id', 'order_number', 'status', 'payment_status', 'delivery_method', 'full_name', 'phone', 'address_line',
            'city', 'postal_code', 'country', 'notes', 'subtotal', 'shipping_fee', 'total', 'items', 'can_cancel',
            'cancel_reason', 'cancelled_at', 'created_at', 'updated_at',
        ]

    def get_can_cancel(self, obj) -> bool:
        if obj.status not in (Order.Status.PENDING_PAYMENT, Order.Status.CONFIRMED):
            return False
        return not any(i.status in (OrderItem.Status.SHIPPED, OrderItem.Status.DELIVERED) for i in obj.items.all())


class CheckoutSerializer(serializers.ModelSerializer):
    class Meta:
        model = Order
        fields = ['delivery_method', 'full_name', 'phone', 'address_line', 'city', 'postal_code', 'country', 'notes']

    def validate(self, attrs):
        if attrs.get('delivery_method', Order.Delivery.DELIVERY) == Order.Delivery.DELIVERY:
            missing = {f: ['Needed for home delivery.'] for f in ('address_line', 'city') if not attrs.get(f, '').strip()}
            if missing:
                raise serializers.ValidationError(missing)
        return attrs


class CancelSerializer(serializers.Serializer):
    reason = serializers.CharField(max_length=500, required=False, allow_blank=True)


class VendorOrderItemSerializer(OrderItemSerializer):
    """An order line as the vendor sees it, with where to send it."""

    order_number = serializers.CharField(source='order.order_number')
    order_status = serializers.CharField(source='order.status')
    payment_status = serializers.CharField(source='order.payment_status')
    delivery_method = serializers.CharField(source='order.delivery_method')
    customer = serializers.SerializerMethodField()
    ordered_at = serializers.DateTimeField(source='order.created_at')

    class Meta(OrderItemSerializer.Meta):
        fields = [
            *OrderItemSerializer.Meta.fields, 'order_number', 'order_status', 'payment_status', 'delivery_method',
            'customer', 'ordered_at',
        ]

    def get_customer(self, obj) -> dict:
        o = obj.order
        return {
            'name': o.full_name, 'phone': str(o.phone), 'address_line': o.address_line, 'city': o.city,
            'postal_code': o.postal_code, 'country': o.country, 'notes': o.notes,
        }


class VendorItemStatusSerializer(serializers.Serializer):
    status = serializers.ChoiceField(choices=[s for s in OrderItem.Status.values if s != OrderItem.Status.PENDING])
