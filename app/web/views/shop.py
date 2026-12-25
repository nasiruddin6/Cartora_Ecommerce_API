from django.contrib import messages
from django.contrib.auth.decorators import login_required
from django.db.models import Prefetch
from django.shortcuts import get_object_or_404, redirect, render
from django.urls import reverse
from django.views.decorators.http import require_POST
from rest_framework.exceptions import ValidationError

from app.cart import services as cart_services
from app.cart.models import CartItem
from app.orders.models import Order
from app.orders.services import place_order, shipping_fee
from app.payments.services import start_payment
from app.products.models import Product, ProductVariant
from app.products.selectors import store_products
from app.reviews.models import Review
from app.reviews.selectors import has_received
from app.wishlist.models import WishlistItem

from ..forms import CheckoutForm, ReviewForm
from .helpers import flash_error, safe_next, wished_ids


def cart_lines(user):
    return list(
        CartItem.objects.filter(cart__user=user)
        .select_related('product__vendor', 'product__category', 'variant')
        .prefetch_related('product__images', 'product__variants')
        .order_by('added_at')
    )


@login_required
def cart_view(request):
    lines = cart_lines(request.user)
    subtotal = sum((line.line_total for line in lines), 0)
    return render(request, 'web/shop/cart.html', {
        'lines': lines, 'subtotal': subtotal, 'shipping': shipping_fee(subtotal, Order.Delivery.DELIVERY) if lines else 0,
    })


@login_required
@require_POST
def cart_add(request, product_id):
    product = get_object_or_404(Product.objects.select_related('vendor', 'category'), pk=product_id)
    variant = None
    if variant_id := request.POST.get('variant'):
        variant = ProductVariant.objects.filter(pk=variant_id).first()
    try:
        quantity = int(request.POST.get('quantity', 1))
        cart_services.add_to_cart(request.user, product, variant, quantity)
    except ValueError:
        messages.error(request, 'Enter a whole number for the quantity.')
    except ValidationError as exc:
        flash_error(request, exc)
    else:
        messages.success(request, f'{product.name} was added to your cart.')
        if request.POST.get('buy_now'):
            return redirect('web:checkout')
    return redirect(safe_next(request, reverse('web:product', args=[product.slug])))


@login_required
@require_POST
def cart_update(request, item_id):
    item = get_object_or_404(CartItem.objects.select_related('product', 'variant'), pk=item_id, cart__user=request.user)
    try:
        cart_services.set_quantity(item, int(request.POST.get('quantity', 0)))
    except ValueError:
        messages.error(request, 'Enter a whole number for the quantity.')
    except ValidationError as exc:
        flash_error(request, exc)
    return redirect('web:cart')


@login_required
@require_POST
def cart_remove(request, item_id):
    item = get_object_or_404(CartItem, pk=item_id, cart__user=request.user)
    name = item.product.name
    item.delete()
    messages.success(request, f'{name} was removed from your cart.')
    return redirect('web:cart')


@login_required
def checkout(request):
    lines = cart_lines(request.user)
    if not lines:
        messages.info(request, 'Your cart is empty.')
        return redirect('web:cart')
    initial = {'full_name': request.user.get_full_name(), 'phone': request.user.phone or None}
    form = CheckoutForm(request.POST or None, initial=initial)
    subtotal = sum((line.line_total for line in lines), 0)
    method = form['delivery_method'].value() or Order.Delivery.DELIVERY
    if request.method == 'POST' and form.is_valid():
        details = {k: v for k, v in form.cleaned_data.items() if k != 'payment_method'}
        try:
            order = place_order(request.user, details)
            start_payment(order, form.cleaned_data['payment_method'], request)
        except ValidationError as exc:
            flash_error(request, exc)
            return redirect('web:cart')
        return redirect('web:order_placed', number=order.order_number)
    return render(request, 'web/shop/checkout.html', {
        'form': form, 'lines': lines, 'subtotal': subtotal, 'shipping': shipping_fee(subtotal, method),
        'total': subtotal + shipping_fee(subtotal, method),
    })


@login_required
def order_placed(request, number):
    order = get_object_or_404(Order.objects.prefetch_related('items'), order_number=number, user=request.user)
    return render(request, 'web/shop/order_placed.html', {'order': order})


@login_required
def wishlist_view(request):
    products = store_products()
    items = WishlistItem.objects.filter(user=request.user, product__in=products).prefetch_related(Prefetch('product', queryset=products))
    return render(request, 'web/shop/wishlist.html', {'items': items, 'wished': wished_ids(request)})


@login_required
@require_POST
def wishlist_toggle(request, product_id):
    product = get_object_or_404(store_products(), pk=product_id)
    item = WishlistItem.objects.filter(user=request.user, product=product).first()
    if item:
        item.delete()
        messages.success(request, f'{product.name} was removed from your wishlist.')
    else:
        WishlistItem.objects.create(user=request.user, product=product)
        messages.success(request, f'{product.name} was saved to your wishlist.')
    return redirect(safe_next(request, reverse('web:wishlist')))


@login_required
@require_POST
def review_add(request, slug):
    product = get_object_or_404(store_products(), slug=slug)
    url = reverse('web:product', args=[slug]) + '#reviews'
    if product.vendor.user_id == request.user.pk:
        messages.error(request, 'You cannot review your own product.')
        return redirect(url)
    if Review.objects.filter(product=product, user=request.user).exists():
        messages.error(request, 'You already reviewed this product.')
        return redirect(url)
    form = ReviewForm(request.POST)
    if form.is_valid():
        Review.objects.create(product=product, user=request.user, is_verified_purchase=has_received(request.user, product), **form.cleaned_data)
        messages.success(request, 'Thank you! Your review is posted.')
    else:
        messages.error(request, 'Choose a rating from 1 to 5 stars.')
    return redirect(url)
