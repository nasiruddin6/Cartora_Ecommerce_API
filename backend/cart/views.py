from django.db import transaction
from django.shortcuts import get_object_or_404
from drf_spectacular.utils import extend_schema
from rest_framework import status
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import MAX_QUANTITY, Cart, CartItem
from .serializers import AddToCartSerializer, CartSerializer, UpdateCartItemSerializer

TAG = ['Cart']


def cart_for(user):
    return Cart.objects.get_or_create(user=user)[0]


def cart_response(cart, request, code=status.HTTP_200_OK):
    items = list(
        cart.items.select_related('product__vendor', 'variant__product').prefetch_related('product__images', 'product__variants')
    )
    data = {
        'items': items,
        'item_count': sum(i.quantity for i in items),
        'subtotal': sum((i.line_total for i in items), 0),
    }
    return Response(CartSerializer(data, context={'request': request}).data, status=code)


def check_stock(item, quantity):
    stock = item.available_stock
    if quantity > stock:
        raise ValidationError({'quantity': [f'Only {stock} left in stock.' if stock else 'This item is out of stock.']})


@extend_schema(tags=TAG)
class CartView(APIView):
    @extend_schema(responses=CartSerializer, summary='My cart with prices and subtotal')
    def get(self, request):
        return cart_response(cart_for(request.user), request)

    @extend_schema(responses={204: None}, summary='Empty my cart')
    def delete(self, request):
        cart_for(request.user).items.all().delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


@extend_schema(tags=TAG)
class CartItemsView(APIView):
    @extend_schema(
        request=AddToCartSerializer, responses={201: CartSerializer},
        summary='Add a product (a variant is required when the product has variants)',
    )
    def post(self, request):
        serializer = AddToCartSerializer(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        cart = cart_for(request.user)
        with transaction.atomic():
            item, created = CartItem.objects.select_for_update().get_or_create(
                cart=cart, product=data['product'], variant=data['variant'], defaults={'quantity': 0}
            )
            quantity = item.quantity + data['quantity']
            if quantity > MAX_QUANTITY:
                raise ValidationError({'quantity': [f'You can have at most {MAX_QUANTITY} of one item.']})
            check_stock(item, quantity)
            item.quantity = quantity
            item.save()
        return cart_response(cart, request, status.HTTP_201_CREATED)


@extend_schema(tags=TAG)
class CartItemView(APIView):
    def get_item(self, request, pk):
        return get_object_or_404(CartItem.objects.select_related('product', 'variant'), pk=pk, cart__user=request.user)

    @extend_schema(request=UpdateCartItemSerializer, responses=CartSerializer, summary='Change the quantity')
    def patch(self, request, pk):
        item = self.get_item(request, pk)
        serializer = UpdateCartItemSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        check_stock(item, serializer.validated_data['quantity'])
        item.quantity = serializer.validated_data['quantity']
        item.save(update_fields=['quantity'])
        return cart_response(item.cart, request)

    @extend_schema(responses=CartSerializer, summary='Remove an item')
    def delete(self, request, pk):
        item = self.get_item(request, pk)
        cart = item.cart
        item.delete()
        return cart_response(cart, request)
