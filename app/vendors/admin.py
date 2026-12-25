from django.contrib import admin
from django.utils import timezone

from .models import Vendor


@admin.register(Vendor)
class VendorAdmin(admin.ModelAdmin):
    list_display = ['shop_name', 'user', 'city', 'status', 'created_at']
    list_filter = ['status']
    search_fields = ['shop_name', 'user__email']
    prepopulated_fields = {'slug': ['shop_name']}
    actions = ['approve']

    @admin.action(description='Approve selected shops')
    def approve(self, request, queryset):
        queryset.update(status=Vendor.Status.APPROVED, rejection_reason='', approved_at=timezone.now())
