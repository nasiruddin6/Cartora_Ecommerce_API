from rest_framework import serializers

from products.models import Product, ProductVariant

from .models import MAX_QUANTITY, CartItem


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
        product, variant = attrs['product'], attrs.get('variant')
        user = self.context['request'].user
        if not (product.is_active and product.vendor.is_approved and product.category.is_active):
            raise serializers.ValidationError({'product': ['This product is not available.']})
        if product.vendor.user_id == user.pk:
            raise serializers.ValidationError({'product': ['You cannot buy your own product.']})
        if product.has_variants and variant is None:
            raise serializers.ValidationError({'variant': ['Choose an option, such as a size.']})
        if variant is not None and (variant.product_id != product.pk or not variant.is_active):
            raise serializers.ValidationError({'variant': ['This option does not belong to the product.']})
        if not product.has_variants:
            attrs['variant'] = None
        return attrs


class UpdateCartItemSerializer(serializers.Serializer):
    quantity = serializers.IntegerField(min_value=1, max_value=MAX_QUANTITY)


class CartSerializer(serializers.Serializer):
    items = CartItemSerializer(many=True)
    item_count = serializers.IntegerField()
    subtotal = serializers.DecimalField(max_digits=12, decimal_places=2)
