from drf_spectacular.utils import extend_schema, extend_schema_view
from rest_framework import mixins, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from core.permissions import IsAdmin, IsApprovedVendor

from . import services
from .models import Order, OrderItem
from .serializers import (
    CancelSerializer, CheckoutSerializer, OrderSerializer, VendorItemStatusSerializer, VendorOrderItemSerializer,
)


@extend_schema(tags=['Orders'])
@extend_schema_view(list=extend_schema(summary='My orders'), retrieve=extend_schema(summary='One of my orders'))
class OrderViewSet(mixins.ListModelMixin, mixins.RetrieveModelMixin, viewsets.GenericViewSet):
    serializer_class = OrderSerializer
    lookup_field = 'order_number'
    filterset_fields = ['status', 'payment_status']

    def get_queryset(self):
        if getattr(self, 'swagger_fake_view', False):
            return Order.objects.none()
        return Order.objects.filter(user=self.request.user).prefetch_related('items__vendor', 'items__product')

    @extend_schema(
        request=CheckoutSerializer, responses={201: OrderSerializer},
        summary='Place an order from my cart (then start a payment)',
    )
    @action(detail=False, methods=['post'])
    def checkout(self, request):
        serializer = CheckoutSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        order = services.place_order(request.user, serializer.validated_data)
        return Response(OrderSerializer(self.get_queryset().get(pk=order.pk)).data, status=status.HTTP_201_CREATED)

    @extend_schema(request=CancelSerializer, responses=OrderSerializer, summary='Cancel my order (stock is put back)')
    @action(detail=True, methods=['post'])
    def cancel(self, request, order_number=None):
        serializer = CancelSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        services.cancel_order(self.get_object(), serializer.validated_data.get('reason', ''))
        return Response(OrderSerializer(self.get_object()).data)


@extend_schema(tags=['Vendor: orders'])
@extend_schema_view(
    list=extend_schema(summary='Order lines for my products'),
    partial_update=extend_schema(request=VendorItemStatusSerializer, summary='Move an order line to its next status'),
)
class VendorOrderItemViewSet(mixins.ListModelMixin, mixins.RetrieveModelMixin, mixins.UpdateModelMixin, viewsets.GenericViewSet):
    permission_classes = [IsApprovedVendor]
    serializer_class = VendorOrderItemSerializer
    http_method_names = ['get', 'patch']
    filterset_fields = ['status', 'order__status']
    search_fields = ['order__order_number', 'product_name', 'sku', 'order__full_name']

    def get_queryset(self):
        if getattr(self, 'swagger_fake_view', False):
            return OrderItem.objects.none()
        return (
            OrderItem.objects.filter(vendor__user=self.request.user)
            .exclude(order__status=Order.Status.PENDING_PAYMENT)
            .select_related('order', 'vendor', 'product')
            .order_by('-order__created_at', 'id')
        )

    def partial_update(self, request, *args, **kwargs):
        serializer = VendorItemStatusSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        item = services.vendor_update_item(self.get_object(), serializer.validated_data['status'])
        return Response(self.get_serializer(self.get_queryset().get(pk=item.pk)).data)


@extend_schema(tags=['Admin: orders'])
class AdminOrderViewSet(mixins.ListModelMixin, mixins.RetrieveModelMixin, viewsets.GenericViewSet):
    permission_classes = [IsAdmin]
    serializer_class = OrderSerializer
    queryset = Order.objects.prefetch_related('items__vendor', 'items__product')
    lookup_field = 'order_number'
    filterset_fields = ['status', 'payment_status', 'delivery_method']
    search_fields = ['order_number', 'full_name', 'user__email']
