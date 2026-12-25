from functools import wraps

from django import forms
from django.contrib import messages
from django.contrib.auth.decorators import login_required
from django.db import transaction
from django.db.models import Count, Q, Sum
from django.shortcuts import get_object_or_404, redirect, render
from django.views.decorators.http import require_POST
from rest_framework.exceptions import ValidationError

from app.orders.models import Order, OrderItem
from app.orders.services import VENDOR_STEPS, vendor_update_item
from app.products.models import MAX_IMAGES, Brand, Category, Product, ProductImage
from app.products.selectors import with_relations, with_stats
from app.products.serializers import ProductWriteSerializer
from app.vendors.models import Vendor

from ..forms import ShopForm
from .helpers import error_text, flash_error, paginate

LOW_STOCK = 3
ATTRIBUTE_ROWS = 6
NEW_VARIANT_ROWS = 6


def vendor_required(view):
    """Signed-in vendor accounts only. approved=True also needs an approved shop."""

    @wraps(view)
    @login_required
    def wrapped(request, *args, **kwargs):
        if request.user.role != 'vendor':
            messages.error(request, 'This area is for vendor accounts.')
            return redirect('web:home')
        vendor = getattr(request.user, 'vendor', None)
        if vendor is None:
            return redirect('web:vendor_apply')
        request.vendor = vendor
        return view(request, *args, **kwargs)

    return wrapped


def approved_only(view):
    @wraps(view)
    def wrapped(request, *args, **kwargs):
        if not request.vendor.is_approved:
            messages.info(request, 'Your shop is waiting for approval. You can add products once an admin approves it.')
            return redirect('web:vendor_dashboard')
        return view(request, *args, **kwargs)

    return wrapped


@login_required
def apply(request):
    if request.user.role != 'vendor':
        messages.error(request, 'Only vendor accounts can open a shop. Sign up as a vendor to sell on Cartora.')
        return redirect('web:home')
    if hasattr(request.user, 'vendor'):
        return redirect('web:vendor_dashboard')
    form = ShopForm(request.POST or None, request.FILES or None)
    if request.method == 'POST' and form.is_valid():
        shop = form.save(commit=False)
        shop.user = request.user
        shop.save()
        messages.success(request, 'Your shop was sent for review. We will email you when an admin approves it.')
        return redirect('web:vendor_dashboard')
    return render(request, 'web/vendor/apply.html', {'form': form})


@vendor_required
def shop_settings(request):
    vendor = request.vendor
    form = ShopForm(request.POST or None, request.FILES or None, instance=vendor)
    if request.method == 'POST' and form.is_valid():
        shop = form.save(commit=False)
        if shop.status == Vendor.Status.REJECTED:
            shop.status, shop.rejection_reason = Vendor.Status.PENDING, ''
            messages.success(request, 'Your shop was sent for review again.')
        else:
            messages.success(request, 'Your shop was saved.')
        shop.save()
        return redirect('web:vendor_shop')
    return render(request, 'web/vendor/shop.html', {'form': form, 'vendor': vendor, 'section': 'shop'})


@vendor_required
def dashboard(request):
    vendor = request.vendor
    lines = OrderItem.objects.filter(vendor=vendor).exclude(order__status=Order.Status.PENDING_PAYMENT)
    sold = lines.exclude(status=OrderItem.Status.CANCELLED)
    products = with_stats(Product.objects.filter(vendor=vendor))
    return render(request, 'web/vendor/dashboard.html', {
        'vendor': vendor,
        'section': 'dashboard',
        'stats': {
            'revenue': sold.filter(status=OrderItem.Status.DELIVERED).aggregate(s=Sum('line_total'))['s'] or 0,
            'open_lines': lines.filter(status__in=[OrderItem.Status.PENDING, OrderItem.Status.PROCESSING]).count(),
            'units': sold.aggregate(s=Sum('quantity'))['s'] or 0,
            'products': products.filter(is_active=True).count(),
        },
        'recent': lines.select_related('order').order_by('-order__created_at')[:6],
        'low_stock': products.filter(is_active=True, available_stock_db__lte=LOW_STOCK).order_by('available_stock_db')[:6],
        'top': products.filter(sold_count__gt=0).order_by('-sold_count')[:5],
    })


@vendor_required
@approved_only
def products(request):
    queryset = with_relations(with_stats(Product.objects.filter(vendor=request.vendor)))
    show = request.GET.get('show', '')
    if show == 'hidden':
        queryset = queryset.filter(is_active=False)
    elif show == 'low':
        queryset = queryset.filter(available_stock_db__lte=LOW_STOCK)
    if search := request.GET.get('q', '').strip():
        queryset = queryset.filter(Q(name__icontains=search) | Q(sku__icontains=search))
    return render(request, 'web/vendor/products.html', {
        'page_obj': paginate(request, queryset), 'show': show, 'search': search, 'section': 'products', 'low': LOW_STOCK,
    })


class ProductBaseForm(forms.ModelForm):
    category = forms.ModelChoiceField(queryset=Category.objects.filter(is_active=True).order_by('parent__name', 'name'))
    brand = forms.ModelChoiceField(queryset=Brand.objects.all(), required=False)

    class Meta:
        model = Product
        fields = ['name', 'description', 'category', 'brand', 'sku', 'price', 'discount_percent', 'discount_starts_at',
                  'discount_ends_at', 'stock', 'is_active']
        widgets = {
            'description': forms.Textarea(attrs={'rows': 5}),
            'discount_starts_at': forms.DateTimeInput(attrs={'type': 'datetime-local'}, format='%Y-%m-%dT%H:%M'),
            'discount_ends_at': forms.DateTimeInput(attrs={'type': 'datetime-local'}, format='%Y-%m-%dT%H:%M'),
        }
        labels = {'is_active': 'Show this product in the store', 'sku': 'SKU (leave empty to create one)',
                  'stock': 'Stock (used when there are no variants)'}


def parse_options(text):
    """'Size: M, Color: White' -> {'Size': 'M', 'Color': 'White'}."""
    options = {}
    for part in filter(None, (p.strip() for p in text.split(','))):
        if ':' not in part:
            raise forms.ValidationError(f'"{part}" needs a name and a value, like Size: M.')
        name, value = (s.strip() for s in part.split(':', 1))
        options[name] = value
    return options


def options_text(options):
    return ', '.join(f'{k}: {v}' for k, v in options.items())


def read_rows(post, prefix, fields, count):
    rows = []
    for i in range(count):
        row = {f: post.get(f'{prefix}-{i}-{f}', '').strip() for f in fields}
        if any(row.values()):
            rows.append((i, row))
    return rows


def product_form(request, product=None):
    vendor = request.vendor
    base = ProductBaseForm(request.POST or None, instance=product)
    attributes = [{'name': a.attribute.name, 'value': a.value} for a in product.attributes.all()] if product else []
    variants = [{'options': options_text(v.options), 'stock': v.stock, 'price': v.price or '', 'sku': v.sku}
                for v in product.variants.filter(is_active=True)] if product else []
    attr_count = max(len(attributes) + 2, ATTRIBUTE_ROWS)
    variant_count = len(variants) + NEW_VARIANT_ROWS
    errors = []

    if request.method == 'POST':
        attributes = [row for _, row in read_rows(request.POST, 'attr', ['name', 'value'], int(request.POST.get('attr_count', 0)))]
        variants = [row for _, row in read_rows(request.POST, 'variant', ['options', 'stock', 'price', 'sku'], int(request.POST.get('variant_count', 0)))]
        attr_count, variant_count = max(len(attributes) + 2, ATTRIBUTE_ROWS), len(variants) + NEW_VARIANT_ROWS
        payload_variants = []
        for i, row in enumerate(variants, start=1):
            try:
                payload_variants.append({'options': parse_options(row['options']), 'stock': row['stock'] or 0,
                                         'price': row['price'] or None, 'sku': row['sku']})
            except forms.ValidationError as exc:
                errors.append(f'Variant {i}: {exc.messages[0]}')
        if base.is_valid() and not errors:
            data = {k: v for k, v in base.cleaned_data.items()}
            data['category'] = data['category'].pk
            data['brand'] = data['brand'].pk if data['brand'] else None
            data['attributes_input'] = attributes
            data['variants_input'] = payload_variants
            serializer = ProductWriteSerializer(product, data=data, partial=False)
            if serializer.is_valid():
                try:
                    with transaction.atomic():
                        saved = serializer.save(**({} if product else {'vendor': vendor}))
                except ValidationError as exc:
                    errors.append(error_text(exc))
                else:
                    for upload in request.FILES.getlist('images')[: max(0, MAX_IMAGES - saved.images.count())]:
                        if upload.size <= 5 * 1024 * 1024:
                            ProductImage.objects.create(product=saved, image=upload, position=saved.images.count())
                    messages.success(request, f'{saved.name} was saved.')
                    return redirect('web:vendor_product', pk=saved.pk)
            else:
                for field, problems in serializer.errors.items():
                    text = error_text(ValidationError(problems))
                    if field in base.fields:
                        base.add_error(field, text)
                    else:
                        errors.append(text)

    while len(attributes) < attr_count:
        attributes.append({'name': '', 'value': ''})
    while len(variants) < variant_count:
        variants.append({'options': '', 'stock': '', 'price': '', 'sku': ''})
    return render(request, 'web/vendor/product_form.html', {
        'form': base, 'product': product, 'attributes': attributes, 'variants': variants, 'errors': errors,
        'section': 'products', 'max_images': MAX_IMAGES,
    })


@vendor_required
@approved_only
def product_add(request):
    return product_form(request)


@vendor_required
@approved_only
def product_edit(request, pk):
    return product_form(request, get_object_or_404(Product, pk=pk, vendor=request.vendor))


@vendor_required
@approved_only
def product_detail(request, pk):
    product = get_object_or_404(with_relations(with_stats(Product.objects.filter(vendor=request.vendor))), pk=pk)
    return render(request, 'web/vendor/product_detail.html', {
        'product': product, 'variants': product.variants.all(), 'section': 'products', 'max_images': MAX_IMAGES,
    })


@vendor_required
@approved_only
@require_POST
def product_delete(request, pk):
    product = get_object_or_404(Product, pk=pk, vendor=request.vendor)
    if product.order_items.exists():
        product.is_active = False
        product.save(update_fields=['is_active'])
        messages.info(request, 'Orders include this product, so it was hidden instead of deleted.')
        return redirect('web:vendor_product', pk=pk)
    product.delete()
    messages.success(request, 'The product was deleted.')
    return redirect('web:vendor_products')


@vendor_required
@approved_only
@require_POST
def image_delete(request, pk, image_id):
    image = get_object_or_404(ProductImage, pk=image_id, product__pk=pk, product__vendor=request.vendor)
    image.image.delete(save=False)
    image.delete()
    messages.success(request, 'The photo was removed.')
    return redirect('web:vendor_product', pk=pk)


@vendor_required
@approved_only
def orders(request):
    lines = (OrderItem.objects.filter(vendor=request.vendor).exclude(order__status=Order.Status.PENDING_PAYMENT)
             .select_related('order', 'product').order_by('-order__created_at', 'id'))
    status = request.GET.get('status', '')
    if status in OrderItem.Status.values:
        lines = lines.filter(status=status)
    counts = dict(OrderItem.objects.filter(vendor=request.vendor).exclude(order__status=Order.Status.PENDING_PAYMENT)
                  .values_list('status').annotate(n=Count('id')))
    return render(request, 'web/vendor/orders.html', {
        'page_obj': paginate(request, lines, 15), 'status': status, 'statuses': OrderItem.Status.choices, 'counts': counts,
        'steps': {k: sorted(v) for k, v in VENDOR_STEPS.items()}, 'section': 'orders',
    })


@vendor_required
@approved_only
@require_POST
def order_update(request, item_id):
    item = get_object_or_404(OrderItem, pk=item_id, vendor=request.vendor)
    try:
        vendor_update_item(item, request.POST.get('status', ''))
    except ValidationError as exc:
        flash_error(request, exc)
    else:
        messages.success(request, f'{item.product_name} in {item.order.order_number} is now {request.POST["status"]}.')
    return redirect(request.POST.get('next') or 'web:vendor_orders')
