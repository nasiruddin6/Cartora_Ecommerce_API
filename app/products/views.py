from collections import defaultdict
from datetime import timedelta

from django.db import transaction
from django.db.models import Count, Max, Min, ProtectedError
from django.shortcuts import get_object_or_404
from django.utils import timezone
from drf_spectacular.utils import OpenApiResponse, extend_schema, extend_schema_view
from rest_framework import generics, status, viewsets
from rest_framework.decorators import action
from rest_framework.exceptions import ValidationError
from rest_framework.parsers import FormParser, MultiPartParser
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from app.core.permissions import IsAdminOrReadOnly, IsApprovedVendor, is_admin

from rest_framework.filters import OrderingFilter, SearchFilter

from .filters import ProductFilterBackend
from .models import MAX_IMAGES, AttributeName, Brand, Category, Product, ProductAttribute, ProductImage, ProductVariant
from .selectors import discount_active_q, store_products, with_relations, with_stats
from .serializers import (
    AttributeNameSerializer, BrandSerializer, CategorySerializer, CategoryTreeSerializer, ImageUploadSerializer,
    ProductDetailSerializer, ProductListSerializer, ProductWriteSerializer, VendorProductSerializer,
)

NEW_ARRIVAL_DAYS = 30
ORDERING_FIELDS = ['final_price', 'created_at', 'rating_avg', 'sold_count', 'name', 'discount_percent']


def category_counts():
    """Store product count per category id, counting products in subcategories too."""
    direct = dict(store_products().order_by().values_list('category_id').annotate(n=Count('id')))
    parents = dict(Category.objects.values_list('id', 'parent_id'))
    totals = defaultdict(int)
    for category_id, n in direct.items():
        seen = set()
        while category_id and category_id not in seen:
            seen.add(category_id)
            totals[category_id] += n
            category_id = parents.get(category_id)
    return totals


@extend_schema(tags=['Catalog'])
class CategoryViewSet(viewsets.ModelViewSet):
    """Categories. Anyone can read them; only admins can change them."""

    serializer_class = CategorySerializer
    permission_classes = [IsAdminOrReadOnly]
    lookup_field = 'slug'
    pagination_class = None
    search_fields = ['name']

    def get_queryset(self):
        queryset = Category.objects.all()
        return queryset if is_admin(self.request.user) else queryset.filter(is_active=True)

    def list(self, request, *args, **kwargs):
        counts = category_counts()
        categories = list(self.filter_queryset(self.get_queryset()))
        for category in categories:
            category.product_count = counts.get(category.pk, 0)
        return Response(self.get_serializer(categories, many=True).data)

    @extend_schema(responses=CategoryTreeSerializer(many=True), summary='Active categories as a tree with product counts')
    @action(detail=False)
    def tree(self, request):
        counts = category_counts()
        nodes = {
            c.pk: {'id': c.pk, 'name': c.name, 'slug': c.slug, 'product_count': counts.get(c.pk, 0), 'children': [], 'parent': c.parent_id}
            for c in Category.objects.filter(is_active=True)
        }
        roots = []
        for node in nodes.values():
            parent = nodes.get(node.pop('parent'))
            (parent['children'] if parent else roots).append(node)
        return Response(roots)

    def perform_destroy(self, instance):
        try:
            instance.delete()
        except ProtectedError:
            raise ValidationError({'detail': 'This category still has products or subcategories. Move them first.'}) from None


@extend_schema(tags=['Catalog'])
class BrandViewSet(viewsets.ModelViewSet):
    serializer_class = BrandSerializer
    permission_classes = [IsAdminOrReadOnly]
    queryset = Brand.objects.all()
    lookup_field = 'slug'
    search_fields = ['name']


@extend_schema(tags=['Catalog'])
class AttributeNameListView(generics.ListAPIView):
    """Attribute and option names vendors have used, for autocomplete. Use ?search=co."""

    serializer_class = AttributeNameSerializer
    permission_classes = [AllowAny]
    queryset = AttributeName.objects.all()
    search_fields = ['name']
    pagination_class = None

    def list(self, request, *args, **kwargs):
        names = self.filter_queryset(self.get_queryset())[:20]
        return Response(self.get_serializer(names, many=True).data)


@extend_schema_view(
    list=extend_schema(
        summary='Browse products',
        description=(
            'Filter with category, vendor, brand, min_price, max_price, min_rating, in_stock, on_sale and attr '
            '(Name:Value, repeatable). Search with ?search=. Sort with ?ordering= one of '
            f'{", ".join(ORDERING_FIELDS)} (prefix "-" for descending). Add ?page= or ?page_size= to paginate.'
        ),
    ),
    retrieve=extend_schema(summary='One product with images, attributes, variants and rating summary'),
)
@extend_schema(tags=['Store'])
class ProductViewSet(viewsets.ReadOnlyModelViewSet):
    permission_classes = [AllowAny]
    lookup_field = 'slug'
    filter_backends = [ProductFilterBackend, SearchFilter, OrderingFilter]
    search_fields = ['name', 'description', 'brand__name', 'vendor__shop_name', 'category__name', 'sku']
    ordering_fields = ORDERING_FIELDS
    ordering = ['-created_at']

    def get_queryset(self):
        return store_products()

    def get_serializer_class(self):
        return ProductDetailSerializer if self.action == 'retrieve' else ProductListSerializer

    def _list(self, queryset):
        queryset = self.filter_queryset(queryset)
        page = self.paginate_queryset(queryset)
        if page is not None:
            return self.get_paginated_response(self.get_serializer(page, many=True).data)
        return Response(self.get_serializer(queryset, many=True).data)

    @extend_schema(summary='Flash sales: discounts with an end time, ending soonest first')
    @action(detail=False, url_path='flash-sales')
    def flash_sales(self, request):
        queryset = self.get_queryset().filter(discount_active_q(), discount_ends_at__isnull=False)
        return self._list(queryset.order_by('discount_ends_at'))

    @extend_schema(summary=f'New arrivals: added in the last {NEW_ARRIVAL_DAYS} days')
    @action(detail=False, url_path='new-arrivals')
    def new_arrivals(self, request):
        since = timezone.now() - timedelta(days=NEW_ARRIVAL_DAYS)
        return self._list(self.get_queryset().filter(created_at__gte=since))

    @extend_schema(summary='Best sellers: most units sold in confirmed orders')
    @action(detail=False, url_path='best-sellers')
    def best_sellers(self, request):
        return self._list(self.get_queryset().filter(sold_count__gt=0).order_by('-sold_count', '-created_at'))

    @extend_schema(
        summary='Facets for the current filters: counts per category, brand, vendor, attribute and rating',
        responses={200: OpenApiResponse(description='Facet counts')},
    )
    @action(detail=False)
    def facets(self, request):
        queryset = self.filter_queryset(self.get_queryset())
        ids = list(queryset.values_list('pk', flat=True))
        base = Product.objects.filter(pk__in=ids).order_by()

        def counts(prefix):
            rows = base.values(f'{prefix}__id', f'{prefix}__name' if prefix != 'vendor' else 'vendor__shop_name', f'{prefix}__slug')
            return [
                {'id': r[f'{prefix}__id'], 'name': r.get(f'{prefix}__name') or r.get('vendor__shop_name'), 'slug': r[f'{prefix}__slug'], 'count': r['n']}
                for r in rows.annotate(n=Count('id')).order_by('-n') if r[f'{prefix}__id']
            ]

        attributes = defaultdict(lambda: defaultdict(set))
        labels = {}
        for name, value, product_id in ProductAttribute.objects.filter(product_id__in=ids).values_list('attribute__name', 'value', 'product_id'):
            labels.setdefault(name.casefold(), name)
            attributes[name.casefold()][value].add(product_id)
        for options, product_id in ProductVariant.objects.filter(product_id__in=ids, is_active=True).values_list('options', 'product_id'):
            for name, value in options.items():
                labels.setdefault(name.casefold(), name)
                attributes[name.casefold()][value].add(product_id)

        prices = queryset.aggregate(min=Min('final_price'), max=Max('final_price'))
        return Response({
            'total': len(ids),
            'categories': counts('category'),
            'brands': counts('brand'),
            'vendors': counts('vendor'),
            'price': {'min': prices['min'], 'max': prices['max']},
            'attributes': {
                labels[key]: sorted(({'value': v, 'count': len(p)} for v, p in values.items()), key=lambda x: -x['count'])
                for key, values in attributes.items()
            },
            'ratings': {f'{star}_and_up': queryset.filter(rating_avg__gte=star).count() for star in (4, 3, 2, 1)},
            'in_stock': queryset.filter(available_stock_db__gt=0).count(),
            'on_sale': queryset.filter(discount_active_q()).count(),
        })


@extend_schema(tags=['Vendor: products'])
@extend_schema_view(
    create=extend_schema(request=ProductWriteSerializer, responses={201: VendorProductSerializer}),
    update=extend_schema(request=ProductWriteSerializer, responses=VendorProductSerializer),
    partial_update=extend_schema(request=ProductWriteSerializer, responses=VendorProductSerializer),
    destroy=extend_schema(description='Deletes the product, or hides it when an order already includes it.'),
)
class VendorProductViewSet(viewsets.ModelViewSet):
    """The signed-in vendor's own products. A vendor can never see or change another vendor's products."""

    permission_classes = [IsApprovedVendor]
    serializer_class = VendorProductSerializer
    filter_fields = ['is_active', 'category']
    search_fields = ['name', 'sku']
    ordering_fields = ORDERING_FIELDS + ['stock']

    def get_queryset(self):
        if getattr(self, 'swagger_fake_view', False):
            return Product.objects.none()
        return with_relations(with_stats(Product.objects.filter(vendor__user=self.request.user)))

    def get_serializer_class(self):
        return ProductWriteSerializer if self.action in ('create', 'update', 'partial_update') else VendorProductSerializer

    def _read(self, product, code=status.HTTP_200_OK):
        product = self.get_queryset().get(pk=product.pk)
        return Response(VendorProductSerializer(product, context=self.get_serializer_context()).data, status=code)

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        with transaction.atomic():
            product = serializer.save(vendor=request.user.vendor)
        return self._read(product, status.HTTP_201_CREATED)

    def update(self, request, *args, **kwargs):
        serializer = self.get_serializer(self.get_object(), data=request.data, partial=kwargs.pop('partial', False))
        serializer.is_valid(raise_exception=True)
        with transaction.atomic():
            product = serializer.save()
        return self._read(product)

    def destroy(self, request, *args, **kwargs):
        product = self.get_object()
        if product.order_items.exists():
            product.is_active = False
            product.save(update_fields=['is_active'])
            return Response({'detail': 'Orders include this product, so it was hidden instead of deleted.'})
        product.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

    @extend_schema(request={'multipart/form-data': ImageUploadSerializer}, responses={201: ImageUploadSerializer}, summary='Add a photo')
    @action(detail=True, methods=['post'], parser_classes=[MultiPartParser, FormParser])
    def images(self, request, pk=None):
        product = self.get_object()
        if product.images.count() >= MAX_IMAGES:
            raise ValidationError({'image': [f'A product can have at most {MAX_IMAGES} photos.']})
        serializer = ImageUploadSerializer(data=request.data, context=self.get_serializer_context())
        serializer.is_valid(raise_exception=True)
        serializer.save(product=product)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    @extend_schema(request=None, responses={204: None}, summary='Remove a photo')
    @action(detail=True, methods=['delete'], url_path=r'images/(?P<image_id>\d+)')
    def delete_image(self, request, pk=None, image_id=None):
        image = get_object_or_404(ProductImage, pk=image_id, product=self.get_object())
        image.image.delete(save=False)
        image.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
