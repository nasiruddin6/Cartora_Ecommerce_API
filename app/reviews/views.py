from django.shortcuts import get_object_or_404
from drf_spectacular.utils import extend_schema, extend_schema_view
from rest_framework import generics, mixins, viewsets
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.permissions import SAFE_METHODS, AllowAny, IsAuthenticated
from rest_framework.response import Response

from app.products.selectors import store_products

from .models import Review
from .selectors import has_received, rating_summary
from .serializers import ReviewSerializer, ReviewSummarySerializer

TAG = ['Reviews']


@extend_schema(tags=TAG)
@extend_schema_view(
    get=extend_schema(summary="A product's reviews (filter by ?rating=5, sort by ?ordering=-created_at or rating)"),
    post=extend_schema(summary='Review a product (one review per product)'),
)
class ProductReviewListView(generics.ListCreateAPIView):
    serializer_class = ReviewSerializer
    filter_fields = ['rating', 'is_verified_purchase']
    ordering_fields = ['created_at', 'rating']

    def get_permissions(self):
        return [AllowAny()] if self.request.method in SAFE_METHODS else [IsAuthenticated()]

    def get_product(self):
        return get_object_or_404(store_products(), slug=self.kwargs['slug'])

    def get_queryset(self):
        if getattr(self, 'swagger_fake_view', False):
            return Review.objects.none()
        return Review.objects.filter(product__slug=self.kwargs['slug']).select_related('user')

    def perform_create(self, serializer):
        product = self.get_product()
        user = self.request.user
        if product.vendor.user_id == user.pk:
            raise PermissionDenied('You cannot review your own product.')
        if Review.objects.filter(product=product, user=user).exists():
            raise ValidationError({'detail': 'You already reviewed this product. Edit your review instead.'})
        serializer.save(product=product, user=user, is_verified_purchase=has_received(user, product))


@extend_schema(tags=TAG)
class ProductReviewSummaryView(generics.GenericAPIView):
    permission_classes = [AllowAny]
    serializer_class = ReviewSummarySerializer

    @extend_schema(summary='Average rating, count and star breakdown')
    def get(self, request, slug):
        return Response(rating_summary(get_object_or_404(store_products(), slug=slug)))


@extend_schema(tags=TAG)
@extend_schema_view(list=extend_schema(summary='My reviews'))
class MyReviewViewSet(mixins.ListModelMixin, mixins.RetrieveModelMixin, mixins.UpdateModelMixin, mixins.DestroyModelMixin, viewsets.GenericViewSet):
    serializer_class = ReviewSerializer
    http_method_names = ['get', 'patch', 'delete']

    def get_queryset(self):
        if getattr(self, 'swagger_fake_view', False):
            return Review.objects.none()
        return Review.objects.filter(user=self.request.user).select_related('user')
