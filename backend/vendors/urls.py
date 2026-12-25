from django.urls import path
from rest_framework.routers import DefaultRouter

from . import views

router = DefaultRouter(trailing_slash=True)
router.include_root_view = False
router.register('vendors', views.VendorViewSet, basename='vendor')
router.register('admin/vendors', views.AdminVendorViewSet, basename='admin-vendor')

urlpatterns = [
    path('vendor/shop/', views.MyVendorView.as_view(), name='my-shop'),
    *router.urls,
]
