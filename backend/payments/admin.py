from django.contrib import admin

from .models import Payment


@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    """Read-only: payments change only through verified webhooks or the admin API actions."""

    list_display = ['reference', 'order', 'provider', 'amount', 'currency', 'status', 'created_at']
    list_filter = ['status', 'provider']
    search_fields = ['reference', 'order__order_number', 'provider_transaction_id']

    def has_change_permission(self, request, obj=None):
        return False

    def has_add_permission(self, request):
        return False
