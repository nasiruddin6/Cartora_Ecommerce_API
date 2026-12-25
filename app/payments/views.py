from drf_spectacular.utils import OpenApiResponse, extend_schema
from rest_framework import mixins, status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from app.core.permissions import IsAdmin, is_admin

from . import services
from .models import Payment
from .providers import PROVIDERS, get_provider
from .serializers import PaymentSerializer, ProviderSerializer, StartPaymentResponseSerializer, StartPaymentSerializer

TAG = ['Payments']


@extend_schema(tags=TAG)
class ProviderListView(APIView):
    permission_classes = [AllowAny]

    @extend_schema(responses=ProviderSerializer(many=True), summary='Payment methods that can be used now')
    def get(self, request):
        data = [{'code': p.code, 'label': p.label, 'description': p.description} for p in PROVIDERS.values() if p.is_available()]
        return Response(data)


@extend_schema(tags=TAG)
class PaymentViewSet(mixins.ListModelMixin, mixins.RetrieveModelMixin, viewsets.GenericViewSet):
    """My payments. Admins see every payment and can confirm cash or record a refund."""

    serializer_class = PaymentSerializer
    throttle_scope = 'payment'
    filter_fields = ['status', 'provider']

    def get_queryset(self):
        if getattr(self, 'swagger_fake_view', False):
            return Payment.objects.none()
        queryset = Payment.objects.select_related('order')
        return queryset if is_admin(self.request.user) else queryset.filter(order__user=self.request.user)

    @extend_schema(request=StartPaymentSerializer, responses={201: StartPaymentResponseSerializer}, summary='Start paying for an order')
    @action(detail=False, methods=['post'])
    def start(self, request):
        serializer = StartPaymentSerializer(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)
        payment, next_step = services.start_payment(
            serializer.validated_data['order_number'], serializer.validated_data['provider'], request
        )
        return Response({'payment': PaymentSerializer(payment).data, 'next_step': next_step}, status=status.HTTP_201_CREATED)

    @extend_schema(request=None, summary='Admin: record that cash on delivery was collected')
    @action(detail=True, methods=['post'], url_path='confirm-cash', permission_classes=[IsAdmin])
    def confirm_cash(self, request, pk=None):
        return Response(PaymentSerializer(services.confirm_cash(self.get_object())).data)

    @extend_schema(request=None, summary='Admin: record a refund made through the provider')
    @action(detail=True, methods=['post'], permission_classes=[IsAdmin])
    def refund(self, request, pk=None):
        return Response(PaymentSerializer(services.record_refund(self.get_object())).data)


@extend_schema(tags=TAG)
class WebhookView(APIView):
    """Where a payment provider reports the result. The signature is checked before anything changes."""

    permission_classes = [AllowAny]
    authentication_classes = []
    throttle_scope = 'payment'

    @extend_schema(request=None, responses={200: OpenApiResponse(description='Accepted')}, summary='Provider webhook')
    def post(self, request, provider):
        handler = get_provider(provider)
        if not handler.has_webhook:
            return Response({'error': {'status': 404, 'message': 'This provider has no webhook.', 'details': None}}, status=404)
        result = handler.parse_webhook(request)
        payment = services.apply_gateway_result(handler.code, result)
        return Response({'reference': payment.reference, 'status': payment.status})
