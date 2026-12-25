from rest_framework import serializers

from .models import Review


class ReviewSerializer(serializers.ModelSerializer):
    reviewer = serializers.SerializerMethodField()

    class Meta:
        model = Review
        fields = ['id', 'product', 'reviewer', 'rating', 'title', 'comment', 'is_verified_purchase', 'created_at', 'updated_at']
        read_only_fields = ['id', 'product', 'reviewer', 'is_verified_purchase', 'created_at', 'updated_at']

    def get_reviewer(self, obj) -> str:
        user = obj.user
        if not user.first_name:
            return 'Cartora shopper'
        return f'{user.first_name} {user.last_name[0]}.' if user.last_name else user.first_name


class ReviewSummarySerializer(serializers.Serializer):
    average = serializers.FloatField()
    count = serializers.IntegerField()
    breakdown = serializers.DictField(child=serializers.IntegerField())
