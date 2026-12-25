from django.urls import path
from rest_framework.routers import DefaultRouter

from . import views

router = DefaultRouter()
router.include_root_view = False
router.register('payments', views.PaymentViewSet, basename='payment')

urlpatterns = [
    path('payments/providers/', views.ProviderListView.as_view(), name='payment-providers'),
    path('payments/webhooks/<str:provider>/', views.WebhookView.as_view(), name='payment-webhook'),
    *router.urls,
]
