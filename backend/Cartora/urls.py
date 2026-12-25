from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path
from drf_spectacular.views import SpectacularAPIView, SpectacularRedocView, SpectacularSwaggerView

admin.site.site_header = 'Cartora admin'
admin.site.site_title = 'Cartora admin'

urlpatterns = [
    path('admin/', admin.site.urls),
    # API documentation
    path('schema/', SpectacularAPIView.as_view(), name='schema'),
    path('swagger/', SpectacularSwaggerView.as_view(url_name='schema'), name='swagger-ui'),
    path('redoc/', SpectacularRedocView.as_view(url_name='schema'), name='redoc'),
    # API
    path('api/', include('core.urls')),
    path('api/', include('users.urls')),
    path('api/', include('vendors.urls')),
    path('api/', include('products.urls')),
    path('api/', include('reviews.urls')),
    path('api/', include('cart.urls')),
    path('api/', include('orders.urls')),
    path('api/', include('payments.urls')),
    path('api/', include('wishlist.urls')),
    # Website
    path('', include('web.urls')),
]

handler404 = 'web.views.pages.not_found'

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
if settings.DEBUG_TOOLBAR:
    from debug_toolbar.toolbar import debug_toolbar_urls

    urlpatterns += debug_toolbar_urls()
