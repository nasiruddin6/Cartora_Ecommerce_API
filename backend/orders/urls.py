from rest_framework.routers import DefaultRouter

from . import views

router = DefaultRouter()
router.include_root_view = False
router.register('orders', views.OrderViewSet, basename='order')
router.register('vendor/order-items', views.VendorOrderItemViewSet, basename='vendor-order-item')
router.register('admin/orders', views.AdminOrderViewSet, basename='admin-order')

urlpatterns = router.urls
