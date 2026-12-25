from django.contrib import messages
from django.contrib.auth import logout, update_session_auth_hash
from django.contrib.auth.decorators import login_required
from django.contrib.auth.forms import PasswordChangeForm
from django.shortcuts import get_object_or_404, redirect, render
from django.views.decorators.http import require_POST
from rest_framework.exceptions import ValidationError

from app.orders.models import Order, OrderItem
from app.orders.services import cancel_order
from app.users.views import sign_out_everywhere

from ..forms import ProfileForm
from .helpers import flash_error, paginate

STEPS = ['confirmed', 'processing', 'shipped', 'delivered']


@login_required
def orders_view(request):
    orders = Order.objects.filter(user=request.user).prefetch_related('items')
    status = request.GET.get('status', '')
    if status in Order.Status.values:
        orders = orders.filter(status=status)
    return render(request, 'web/account/orders.html', {
        'page_obj': paginate(request, orders, 10), 'status': status, 'statuses': Order.Status.choices, 'section': 'orders',
    })


@login_required
def order_detail(request, number):
    order = get_object_or_404(Order.objects.prefetch_related('items__product__images', 'payments'), order_number=number, user=request.user)
    shipped = any(i.status in (OrderItem.Status.SHIPPED, OrderItem.Status.DELIVERED) for i in order.items.all())
    can_cancel = order.status in (Order.Status.PENDING_PAYMENT, Order.Status.CONFIRMED) and not shipped
    reached = STEPS.index(order.status) if order.status in STEPS else -1
    return render(request, 'web/account/order_detail.html', {
        'order': order, 'can_cancel': can_cancel, 'steps': [(s, i <= reached) for i, s in enumerate(STEPS)],
        'payment': order.payments.first(), 'section': 'orders',
    })


@login_required
@require_POST
def order_cancel(request, number):
    order = get_object_or_404(Order, order_number=number, user=request.user)
    try:
        cancel_order(order, request.POST.get('reason', '').strip()[:500])
    except ValidationError as exc:
        flash_error(request, exc)
    else:
        messages.success(request, 'Your order was cancelled.')
    return redirect('web:order_detail', number=number)


@login_required
def profile_view(request):
    form = ProfileForm(request.POST or None, request.FILES or None, instance=request.user)
    password_form = PasswordChangeForm(request.user)
    if request.method == 'POST' and form.is_valid():
        form.save()
        messages.success(request, 'Your profile was saved.')
        return redirect('web:profile')
    return render(request, 'web/account/profile.html', {'form': form, 'password_form': password_form, 'section': 'profile'})


@login_required
@require_POST
def change_password(request):
    form = PasswordChangeForm(request.user, request.POST)
    if form.is_valid():
        user = form.save()
        update_session_auth_hash(request, user)
        sign_out_everywhere(user)
        messages.success(request, 'Your password was changed. Other devices are signed out.')
        return redirect('web:profile')
    return render(request, 'web/account/profile.html', {'form': ProfileForm(instance=request.user), 'password_form': form, 'section': 'profile'})


@login_required
@require_POST
def delete_account(request):
    if request.POST.get('confirm') != 'DELETE':
        messages.error(request, 'Type DELETE to confirm.')
        return redirect('web:profile')
    user = request.user
    user.is_active = False
    user.save(update_fields=['is_active'])
    sign_out_everywhere(user)
    logout(request)
    messages.success(request, 'Your account was deleted.')
    return redirect('web:home')
