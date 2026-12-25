from rest_framework import serializers

from .models import Vendor


class PublicVendorSerializer(serializers.ModelSerializer):
    product_count = serializers.IntegerField(read_only=True, default=0)

    class Meta:
        model = Vendor
        fields = ['id', 'shop_name', 'slug', 'description', 'logo', 'city', 'product_count', 'created_at']


class MyVendorSerializer(serializers.ModelSerializer):
    """The vendor's own shop. Status fields are set by admins only."""

    class Meta:
        model = Vendor
        fields = [
            'id', 'shop_name', 'slug', 'description', 'logo', 'phone', 'address', 'city',
            'status', 'rejection_reason', 'approved_at', 'created_at',
        ]
        read_only_fields = ['id', 'slug', 'status', 'rejection_reason', 'approved_at', 'created_at']


class AdminVendorSerializer(MyVendorSerializer):
    email = serializers.EmailField(source='user.email', read_only=True)

    class Meta(MyVendorSerializer.Meta):
        fields = [*MyVendorSerializer.Meta.fields, 'email']
        read_only_fields = fields


class RejectSerializer(serializers.Serializer):
    reason = serializers.CharField(max_length=1000)
