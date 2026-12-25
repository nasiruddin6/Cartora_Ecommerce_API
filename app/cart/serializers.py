from rest_framework import serializers

from app.products.models import Product, ProductVariant

from .models import MAX_QUANTITY, CartItem
from .services import check_purchasable


class CartItemSerializer(serializers.ModelSerializer):
    product = serializers.SerializerMethodField()
    variant = serializers.SerializerMethodField()
    unit_price = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    line_total = serializers.DecimalField(max_digits=12, decimal_places=2, read_only=True)
    available_stock = serializers.IntegerField(read_only=True)

    class Meta:
        model = CartItem
        fields = ['id', 'product', 'variant', 'quantity', 'unit_price', 'line_total', 'available_stock', 'added_at']

    def get_product(self, obj) -> dict:
        image = obj.product.images.first()
        request = self.context.get('request')
        url = image and (request.build_absolute_uri(image.image.url) if request else image.image.url)
        return {'id': obj.product_id, 'name': obj.product.name, 'slug': obj.product.slug, 'vendor': obj.product.vendor.shop_name, 'image': url}

    def get_variant(self, obj) -> dict | None:
        return obj.variant and {'id': obj.variant_id, 'sku': obj.variant.sku, 'options': obj.variant.options}


class AddToCartSerializer(serializers.Serializer):
    product = serializers.PrimaryKeyRelatedField(queryset=Product.objects.select_related('vendor', 'category'))
    variant = serializers.PrimaryKeyRelatedField(queryset=ProductVariant.objects.all(), required=False, allow_null=True)
    quantity = serializers.IntegerField(min_value=1, max_value=MAX_QUANTITY, default=1)

    def validate(self, attrs):
        attrs['variant'] = check_purchasable(self.context['request'].user, attrs['product'], attrs.get('variant'))
        return attrs


class UpdateCartItemSerializer(serializers.Serializer):
    quantity = serializers.IntegerField(min_value=1, max_value=MAX_QUANTITY)


class CartSerializer(serializers.Serializer):
    items = CartItemSerializer(many=True)
    item_count = serializers.IntegerField()
    subtotal = serializers.DecimalField(max_digits=12, decimal_places=2)
