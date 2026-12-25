from django.urls import path
from rest_framework.routers import DefaultRouter

from . import views

router = DefaultRouter()
router.include_root_view = False
router.register('categories', views.CategoryViewSet, basename='category')
router.register('brands', views.BrandViewSet, basename='brand')
router.register('products', views.ProductViewSet, basename='product')
router.register('vendor/products', views.VendorProductViewSet, basename='vendor-product')

urlpatterns = [
    path('attributes/', views.AttributeNameListView.as_view(), name='attribute-names'),
    *router.urls,
]
