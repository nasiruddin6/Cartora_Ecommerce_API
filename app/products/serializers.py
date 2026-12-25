from decimal import Decimal

from django.utils import timezone
from drf_spectacular.utils import extend_schema_field
from rest_framework import serializers

from .models import (
    MAX_VARIANT_OPTIONS, MAX_VARIANTS, AttributeName, Brand, Category, Product, ProductAttribute, ProductImage,
    ProductVariant,
)

FORBIDDEN = set('|=')


def clean_label(value, what):
    value = str(value).strip()
    if not value:
        raise serializers.ValidationError(f'{what} cannot be empty.')
    if FORBIDDEN & set(value):
        raise serializers.ValidationError(f'{what} cannot contain "|" or "=".')
    return value


# ---------- categories, brands, attributes ----------

class CategorySerializer(serializers.ModelSerializer):
    product_count = serializers.IntegerField(read_only=True, default=0)

    class Meta:
        model = Category
        fields = ['id', 'name', 'slug', 'parent', 'description', 'image', 'is_active', 'product_count']
        read_only_fields = ['id', 'slug']

    def validate_parent(self, parent):
        if parent and self.instance and parent.pk in self.instance.descendant_ids():
            raise serializers.ValidationError('A category cannot sit inside itself or its own subcategory.')
        return parent


class CategoryTreeSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    name = serializers.CharField()
    slug = serializers.CharField()
    product_count = serializers.IntegerField()
    children = serializers.ListField(child=serializers.DictField())


class BrandSerializer(serializers.ModelSerializer):
    class Meta:
        model = Brand
        fields = ['id', 'name', 'slug']
        read_only_fields = ['id', 'slug']


class AttributeNameSerializer(serializers.ModelSerializer):
    class Meta:
        model = AttributeName
        fields = ['id', 'name']


# ---------- read ----------

class ProductImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductImage
        fields = ['id', 'image', 'alt_text', 'position']
        read_only_fields = ['id']


class ProductAttributeSerializer(serializers.ModelSerializer):
    name = serializers.CharField(source='attribute.name')

    class Meta:
        model = ProductAttribute
        fields = ['name', 'value']


class VariantSerializer(serializers.ModelSerializer):
    price = serializers.DecimalField(source='base_price', max_digits=10, decimal_places=2)
    final_price = serializers.DecimalField(source='sale_price', max_digits=10, decimal_places=2)
    in_stock = serializers.SerializerMethodField()

    class Meta:
        model = ProductVariant
        fields = ['id', 'sku', 'options', 'price', 'final_price', 'stock', 'in_stock']

    def get_in_stock(self, obj) -> bool:
        return obj.stock > 0


class VendorVariantSerializer(VariantSerializer):
    custom_price = serializers.DecimalField(source='price', max_digits=10, decimal_places=2, allow_null=True)
    has_orders = serializers.SerializerMethodField()

    class Meta(VariantSerializer.Meta):
        fields = [*VariantSerializer.Meta.fields, 'custom_price', 'is_active', 'has_orders']

    def get_has_orders(self, obj) -> bool:
        return obj.order_items.exists()


class ProductListSerializer(serializers.ModelSerializer):
    vendor = serializers.SerializerMethodField()
    category = serializers.SerializerMethodField()
    brand = serializers.CharField(source='brand.name', default=None)
    final_price = serializers.SerializerMethodField()
    is_on_sale = serializers.SerializerMethodField()
    sale_ends_at = serializers.SerializerMethodField()
    image = serializers.SerializerMethodField()
    in_stock = serializers.SerializerMethodField()
    rating_avg = serializers.SerializerMethodField()
    rating_count = serializers.IntegerField(read_only=True, default=0)
    sold_count = serializers.IntegerField(read_only=True, default=0)

    class Meta:
        model = Product
        fields = [
            'id', 'name', 'slug', 'vendor', 'category', 'brand', 'price', 'final_price', 'discount_percent',
            'is_on_sale', 'sale_ends_at', 'image', 'in_stock', 'rating_avg', 'rating_count', 'sold_count', 'created_at',
        ]

    def get_vendor(self, obj) -> dict:
        return {'id': obj.vendor_id, 'shop_name': obj.vendor.shop_name, 'slug': obj.vendor.slug}

    def get_category(self, obj) -> dict:
        return {'id': obj.category_id, 'name': obj.category.name, 'slug': obj.category.slug}

    @extend_schema_field(serializers.DecimalField(max_digits=10, decimal_places=2))
    def get_final_price(self, obj):
        prices = [v.sale_price for v in obj.active_variants()]
        return str(min(prices) if prices else obj.sale_price())

    def get_is_on_sale(self, obj) -> bool:
        return obj.is_discount_active()

    @extend_schema_field(serializers.DateTimeField(allow_null=True))
    def get_sale_ends_at(self, obj):
        return obj.discount_ends_at if obj.is_discount_active() else None

    @extend_schema_field(serializers.URLField(allow_null=True))
    def get_image(self, obj):
        images = list(obj.images.all())
        if not images:
            return None
        request = self.context.get('request')
        return request.build_absolute_uri(images[0].image.url) if request else images[0].image.url

    def get_in_stock(self, obj) -> bool:
        return obj.available_stock > 0

    def get_rating_avg(self, obj) -> float:
        return round(getattr(obj, 'rating_avg', 0) or 0, 2)


class ProductDetailSerializer(ProductListSerializer):
    images = ProductImageSerializer(many=True, read_only=True)
    attributes = ProductAttributeSerializer(many=True, read_only=True)
    variants = serializers.SerializerMethodField()
    options = serializers.SerializerMethodField()
    stock = serializers.SerializerMethodField()
    rating_summary = serializers.SerializerMethodField()

    class Meta(ProductListSerializer.Meta):
        fields = [
            *ProductListSerializer.Meta.fields, 'sku', 'description', 'images', 'attributes', 'options', 'variants',
            'stock', 'rating_summary',
        ]

    @extend_schema_field(VariantSerializer(many=True))
    def get_variants(self, obj):
        return VariantSerializer(obj.active_variants(), many=True, context=self.context).data

    def get_options(self, obj) -> dict:
        """Each option name with its values in the order vendors listed them, for size pickers."""
        options = {}
        for variant in obj.active_variants():
            for name, value in variant.options.items():
                values = options.setdefault(name, [])
                if value not in values:
                    values.append(value)
        return options

    def get_stock(self, obj) -> int:
        return obj.available_stock

    def get_rating_summary(self, obj) -> dict:
        from app.reviews.selectors import rating_summary

        return rating_summary(obj)


class VendorProductSerializer(ProductDetailSerializer):
    """What the vendor sees of their own product: hidden ones too, and every variant."""

    @extend_schema_field(VendorVariantSerializer(many=True))
    def get_variants(self, obj):
        return VendorVariantSerializer(obj.variants.all(), many=True, context=self.context).data

    class Meta(ProductDetailSerializer.Meta):
        fields = [
            *ProductDetailSerializer.Meta.fields, 'is_active', 'discount_starts_at', 'discount_ends_at', 'updated_at',
        ]


# ---------- write ----------

class AttributeInputSerializer(serializers.Serializer):
    name = serializers.CharField(max_length=50)
    value = serializers.CharField(max_length=120)

    def validate_name(self, value):
        return clean_label(value, 'An attribute name')

    def validate_value(self, value):
        return clean_label(value, 'An attribute value')


class VariantInputSerializer(serializers.Serializer):
    options = serializers.DictField(child=serializers.CharField(max_length=60))
    price = serializers.DecimalField(max_digits=10, decimal_places=2, min_value=Decimal('0.01'), required=False, allow_null=True)
    stock = serializers.IntegerField(min_value=0, default=0)
    sku = serializers.CharField(max_length=80, required=False, allow_blank=True)

    def validate_options(self, options):
        if not options:
            raise serializers.ValidationError('A variant needs at least one option, such as Size.')
        if len(options) > MAX_VARIANT_OPTIONS:
            raise serializers.ValidationError(f'A variant can have at most {MAX_VARIANT_OPTIONS} options.')
        cleaned, seen = {}, set()
        for name, value in options.items():
            name = clean_label(name, 'An option name')
            if len(name) > 50:
                raise serializers.ValidationError('Option names can be at most 50 characters.')
            if name.casefold() in seen:
                raise serializers.ValidationError(f'The option "{name}" is listed twice.')
            seen.add(name.casefold())
            cleaned[name] = clean_label(value, f'The value of "{name}"')
        return cleaned


class ProductWriteSerializer(serializers.ModelSerializer):
    category = serializers.PrimaryKeyRelatedField(queryset=Category.objects.filter(is_active=True))
    brand = serializers.PrimaryKeyRelatedField(queryset=Brand.objects.all(), required=False, allow_null=True)
    sku = serializers.CharField(max_length=40, required=False, allow_blank=True)
    attributes_input = AttributeInputSerializer(many=True, required=False, write_only=True)
    variants_input = VariantInputSerializer(many=True, required=False, write_only=True)

    class Meta:
        model = Product
        fields = [
            'name', 'description', 'category', 'brand', 'sku', 'price', 'discount_percent', 'discount_starts_at',
            'discount_ends_at', 'stock', 'is_active', 'attributes_input', 'variants_input',
        ]

    def validate_sku(self, value):
        value = value.strip().upper()
        if value and Product.objects.filter(sku=value).exclude(pk=getattr(self.instance, 'pk', None)).exists():
            raise serializers.ValidationError('Another product already uses this SKU.')
        return value

    def validate_attributes_input(self, items):
        seen = set()
        for item in items:
            key = item['name'].casefold()
            if key in seen:
                raise serializers.ValidationError(f'The attribute "{item["name"]}" is listed twice.')
            seen.add(key)
        return items

    def validate_variants_input(self, items):
        if len(items) > MAX_VARIANTS:
            raise serializers.ValidationError(f'A product can have at most {MAX_VARIANTS} variants.')
        if not items:
            return items
        names = {n.casefold() for n in items[0]['options']}
        combos = set()
        for i, item in enumerate(items, start=1):
            if {n.casefold() for n in item['options']} != names:
                raise serializers.ValidationError(
                    f'Variant {i} has different options from variant 1. Every variant needs the same option names.'
                )
            key = ProductVariant.make_key(item['options'])
            if key in combos:
                label = ', '.join(f'{k}: {v}' for k, v in item['options'].items())
                raise serializers.ValidationError(f'The combination {label} is listed twice.')
            combos.add(key)
        # Use the first variant's spelling of each option name for all of them.
        spelling = {n.casefold(): n for n in items[0]['options']}
        for item in items:
            item['options'] = {spelling[k.casefold()]: v for k, v in item['options'].items()}
        return items

    def validate(self, attrs):
        starts = attrs.get('discount_starts_at', getattr(self.instance, 'discount_starts_at', None))
        ends = attrs.get('discount_ends_at', getattr(self.instance, 'discount_ends_at', None))
        if starts and ends and ends <= starts:
            raise serializers.ValidationError({'discount_ends_at': ['The discount must end after it starts.']})
        if 'discount_ends_at' in attrs and ends and ends <= timezone.now() and not self.instance:
            raise serializers.ValidationError({'discount_ends_at': ['This date has already passed.']})
        return attrs

    def create(self, validated_data):
        from .services import save_attributes, sync_variants

        attributes = validated_data.pop('attributes_input', None)
        variants = validated_data.pop('variants_input', None)
        product = Product.objects.create(**validated_data)
        if attributes is not None:
            save_attributes(product, attributes)
        if variants is not None:
            sync_variants(product, variants)
        return product

    def update(self, instance, validated_data):
        from .services import save_attributes, sync_variants

        attributes = validated_data.pop('attributes_input', None)
        variants = validated_data.pop('variants_input', None)
        for field, value in validated_data.items():
            setattr(instance, field, value)
        instance.save()
        if attributes is not None:
            save_attributes(instance, attributes)
        if variants is not None:
            sync_variants(instance, variants)
        return instance


class ImageUploadSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductImage
        fields = ['id', 'image', 'alt_text', 'position']
        read_only_fields = ['id']

    def validate_image(self, image):
        if image.size > 5 * 1024 * 1024:
            raise serializers.ValidationError('An image can be at most 5 MB.')
        return image
