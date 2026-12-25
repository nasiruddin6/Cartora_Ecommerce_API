from rest_framework import serializers

from app.orders.models import Order

from .models import Payment


class PaymentSerializer(serializers.ModelSerializer):
    order_number = serializers.CharField(source='order.order_number', read_only=True)

    class Meta:
        model = Payment
        fields = [
            'id', 'order_number', 'provider', 'reference', 'amount', 'currency', 'status', 'provider_transaction_id',
            'failure_reason', 'verified_at', 'created_at',
        ]


class StartPaymentSerializer(serializers.Serializer):
    order_number = serializers.CharField()
    provider = serializers.CharField(help_text='A code from GET /api/payments/providers/, e.g. cod or sandbox.')

    def validate_order_number(self, value):
        order = Order.objects.filter(order_number=value, user=self.context['request'].user).first()
        if order is None:
            raise serializers.ValidationError('No such order.')
        return order


class StartPaymentResponseSerializer(serializers.Serializer):
    payment = PaymentSerializer()
    next_step = serializers.DictField()


class ProviderSerializer(serializers.Serializer):
    code = serializers.CharField()
    label = serializers.CharField()
    description = serializers.CharField()
