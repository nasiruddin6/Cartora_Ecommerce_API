from django.core.mail import send_mail
from django.conf import settings
from django.db.models import Count, Q
from django.shortcuts import get_object_or_404
from django.utils import timezone
from drf_spectacular.utils import OpenApiParameter, extend_schema, extend_schema_view
from rest_framework import mixins, status, viewsets
from rest_framework.decorators import action
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from app.core.permissions import IsAdmin

from .models import Vendor
from .serializers import AdminVendorSerializer, MyVendorSerializer, PublicVendorSerializer, RejectSerializer


def notify(vendor, subject, body):
    send_mail(subject, body, settings.DEFAULT_FROM_EMAIL, [vendor.user.email], fail_silently=True)


@extend_schema_view(
    list=extend_schema(summary='List approved vendors'),
    retrieve=extend_schema(summary='One approved vendor'),
)
@extend_schema(tags=['Vendors'])
class VendorViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = PublicVendorSerializer
    permission_classes = [AllowAny]
    lookup_field = 'slug'
    search_fields = ['shop_name', 'description', 'city']
    ordering_fields = ['shop_name', 'created_at', 'product_count']

    def get_queryset(self):
        live = Q(products__is_active=True)
        return Vendor.objects.filter(status=Vendor.Status.APPROVED).annotate(
            product_count=Count('products', filter=live, distinct=True)
        )


@extend_schema(tags=['Vendor: shop'])
class MyVendorView(APIView):
    """The signed-in vendor's own shop: apply for one, read it, or change it."""

    parser_classes = [JSONParser, MultiPartParser, FormParser]

    def check_vendor_role(self, request):
        if request.user.role != 'vendor':
            raise PermissionDenied('Only vendor accounts have a shop. Sign up as a vendor.')

    def get_vendor(self, request):
        self.check_vendor_role(request)
        return get_object_or_404(Vendor, user=request.user)

    @extend_schema(responses=MyVendorSerializer, summary='My shop and its review status')
    def get(self, request):
        return Response(MyVendorSerializer(self.get_vendor(request), context={'request': request}).data)

    @extend_schema(request=MyVendorSerializer, responses={201: MyVendorSerializer}, summary='Apply for a shop (an admin reviews it)')
    def post(self, request):
        self.check_vendor_role(request)
        if Vendor.objects.filter(user=request.user).exists():
            raise ValidationError({'detail': 'You already have a shop. Edit it instead.'})
        serializer = MyVendorSerializer(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)
        serializer.save(user=request.user)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    @extend_schema(request=MyVendorSerializer, responses=MyVendorSerializer, summary='Edit my shop (a rejected shop goes back to review)')
    def patch(self, request):
        vendor = self.get_vendor(request)
        serializer = MyVendorSerializer(vendor, data=request.data, partial=True, context={'request': request})
        serializer.is_valid(raise_exception=True)
        extra = {}
        if vendor.status == Vendor.Status.REJECTED:
            extra = {'status': Vendor.Status.PENDING, 'rejection_reason': ''}
        serializer.save(**extra)
        return Response(serializer.data)


@extend_schema(tags=['Admin: vendors'])
@extend_schema_view(list=extend_schema(parameters=[OpenApiParameter('status', str, enum=Vendor.Status.values)]))
class AdminVendorViewSet(mixins.ListModelMixin, mixins.RetrieveModelMixin, viewsets.GenericViewSet):
    serializer_class = AdminVendorSerializer
    permission_classes = [IsAdmin]
    queryset = Vendor.objects.select_related('user').order_by('-created_at')
    filter_fields = ['status']
    search_fields = ['shop_name', 'user__email', 'city']

    @extend_schema(request=None, summary='Approve a shop')
    @action(detail=True, methods=['post'])
    def approve(self, request, pk=None):
        vendor = self.get_object()
        vendor.status, vendor.rejection_reason, vendor.approved_at = Vendor.Status.APPROVED, '', timezone.now()
        vendor.save(update_fields=['status', 'rejection_reason', 'approved_at'])
        notify(vendor, 'Your Cartora shop is approved', f'{vendor.shop_name} is approved. You can now add products.')
        return Response(self.get_serializer(vendor).data)

    @extend_schema(request=RejectSerializer, summary='Reject a shop with a reason')
    @action(detail=True, methods=['post'])
    def reject(self, request, pk=None):
        vendor = self.get_object()
        serializer = RejectSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        vendor.status, vendor.rejection_reason = Vendor.Status.REJECTED, serializer.validated_data['reason']
        vendor.save(update_fields=['status', 'rejection_reason'])
        notify(vendor, 'Your Cartora shop needs changes', f'Reason: {vendor.rejection_reason}')
        return Response(self.get_serializer(vendor).data)

    @extend_schema(request=None, summary='Suspend a shop (its products stop showing)')
    @action(detail=True, methods=['post'])
    def suspend(self, request, pk=None):
        vendor = self.get_object()
        vendor.status = Vendor.Status.SUSPENDED
        vendor.save(update_fields=['status'])
        return Response(self.get_serializer(vendor).data)
