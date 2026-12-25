from django.contrib import admin

from .models import Order, OrderItem


class ItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    can_delete = False
    readonly_fields = ['product', 'variant', 'vendor', 'product_name', 'sku', 'variant_options', 'unit_price', 'quantity', 'line_total']


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ['order_number', 'user', 'status', 'payment_status', 'total', 'created_at']
    list_filter = ['status', 'payment_status', 'delivery_method']
    search_fields = ['order_number', 'user__email', 'full_name']
    readonly_fields = ['order_number', 'subtotal', 'shipping_fee', 'total', 'payment_status']
    inlines = [ItemInline]
