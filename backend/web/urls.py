from django.urls import path

from .views import account, auth, pages, shop, store, vendor

app_name = 'web'

urlpatterns = [
    path('', store.home, name='home'),
    path('shop/', store.product_list, name='products'),
    path('hot-deals/', store.product_list, {'kind': 'hot_deals'}, name='hot_deals'),
    path('new-arrivals/', store.product_list, {'kind': 'new_arrivals'}, name='new_arrivals'),
    path('top-products/', store.product_list, {'kind': 'top_products'}, name='top_products'),
    path('top-rated/', store.product_list, {'kind': 'top_rated'}, name='top_rated'),
    path('products/<slug:slug>/', store.product_detail, name='product'),
    path('products/<slug:slug>/review/', shop.review_add, name='review_add'),
    path('vendors/', store.vendor_list, name='vendors'),
    path('vendors/<slug:slug>/', store.vendor_detail, name='vendor'),
    # auth
    path('login/', auth.login_view, name='login'),
    path('register/', auth.register_view, name='register'),
    path('verify-email/', auth.verify_view, name='verify'),
    path('resend-code/', auth.resend_view, name='resend_code'),
    path('forgot-password/', auth.forgot_password_view, name='forgot_password'),
    path('reset-password/', auth.reset_password_view, name='reset_password'),
    path('logout/', auth.logout_view, name='logout'),
    # cart, checkout, wishlist
    path('cart/', shop.cart_view, name='cart'),
    path('cart/add/<int:product_id>/', shop.cart_add, name='cart_add'),
    path('cart/items/<int:item_id>/update/', shop.cart_update, name='cart_update'),
    path('cart/items/<int:item_id>/remove/', shop.cart_remove, name='cart_remove'),
    path('checkout/', shop.checkout, name='checkout'),
    path('orders/<str:number>/placed/', shop.order_placed, name='order_placed'),
    path('wishlist/', shop.wishlist_view, name='wishlist'),
    path('wishlist/<int:product_id>/toggle/', shop.wishlist_toggle, name='wishlist_toggle'),
    # account
    path('orders/', account.orders_view, name='orders'),
    path('orders/<str:number>/', account.order_detail, name='order_detail'),
    path('orders/<str:number>/cancel/', account.order_cancel, name='order_cancel'),
    path('profile/', account.profile_view, name='profile'),
    path('profile/password/', account.change_password, name='change_password'),
    path('profile/delete/', account.delete_account, name='delete_account'),
    # vendor portal
    path('vendor/apply/', vendor.apply, name='vendor_apply'),
    path('vendor/', vendor.dashboard, name='vendor_dashboard'),
    path('vendor/shop/', vendor.shop_settings, name='vendor_shop'),
    path('vendor/products/', vendor.products, name='vendor_products'),
    path('vendor/products/new/', vendor.product_add, name='vendor_product_add'),
    path('vendor/products/<int:pk>/', vendor.product_detail, name='vendor_product'),
    path('vendor/products/<int:pk>/edit/', vendor.product_edit, name='vendor_product_edit'),
    path('vendor/products/<int:pk>/delete/', vendor.product_delete, name='vendor_product_delete'),
    path('vendor/products/<int:pk>/images/<int:image_id>/delete/', vendor.image_delete, name='vendor_image_delete'),
    path('vendor/orders/', vendor.orders, name='vendor_orders'),
    path('vendor/orders/<int:item_id>/update/', vendor.order_update, name='vendor_order_update'),
    # pages
    path('about/', pages.about, name='about'),
    path('faqs/', pages.faqs, name='faqs'),
    path('policies/<slug:key>/', pages.policy, name='policy'),
]
