from django.urls import path
from rest_framework.routers import DefaultRouter

from . import views

router = DefaultRouter()
router.include_root_view = False
router.register('reviews', views.MyReviewViewSet, basename='review')

urlpatterns = [
    path('products/<slug:slug>/reviews/', views.ProductReviewListView.as_view(), name='product-reviews'),
    path('products/<slug:slug>/reviews/summary/', views.ProductReviewSummaryView.as_view(), name='product-review-summary'),
    *router.urls,
]
