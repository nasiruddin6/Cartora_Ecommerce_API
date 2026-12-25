from django.db.models import Prefetch
from django.shortcuts import get_object_or_404
from drf_spectacular.utils import extend_schema
from rest_framework import status
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response
from rest_framework.views import APIView

from app.products.selectors import store_products

from .models import WishlistItem
from .serializers import AddToWishlistSerializer, WishlistItemSerializer

TAG = ['Wishlist']


def items_for(user):
    products = store_products()
    return WishlistItem.objects.filter(user=user, product__in=products).prefetch_related(
        Prefetch('product', queryset=products)
    )


@extend_schema(tags=TAG)
class WishlistView(APIView):
    @extend_schema(responses=WishlistItemSerializer(many=True), summary='My wishlist')
    def get(self, request):
        return Response(WishlistItemSerializer(items_for(request.user), many=True, context={'request': request}).data)

    @extend_schema(request=AddToWishlistSerializer, responses={201: WishlistItemSerializer}, summary='Save a product')
    def post(self, request):
        serializer = AddToWishlistSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        product = store_products().filter(pk=serializer.validated_data['product']).first()
        if product is None:
            raise ValidationError({'product': ['This product is not available.']})
        if WishlistItem.objects.filter(user=request.user, product=product).exists():
            raise ValidationError({'product': ['This product is already in your wishlist.']})
        item = WishlistItem.objects.create(user=request.user, product=product)
        item.product = product
        return Response(WishlistItemSerializer(item, context={'request': request}).data, status=status.HTTP_201_CREATED)


@extend_schema(tags=TAG)
class WishlistItemView(APIView):
    @extend_schema(responses={204: None}, summary='Remove a product from my wishlist')
    def delete(self, request, product_id):
        get_object_or_404(WishlistItem, user=request.user, product_id=product_id).delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
