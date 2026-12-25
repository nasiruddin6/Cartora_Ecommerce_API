"""Saving a product's attributes and variants."""

from django.utils.text import slugify
from rest_framework.exceptions import ValidationError

from .models import AttributeName, ProductAttribute, ProductVariant


def save_attributes(product, attributes):
    """Replace the product's attributes with the given [{name, value}] list (already validated)."""
    product.attributes.all().delete()
    ProductAttribute.objects.bulk_create(
        ProductAttribute(product=product, attribute=AttributeName.for_name(item['name']), value=item['value'].strip())
        for item in attributes
    )


def _variant_sku(product, options, taken):
    base = f'{product.sku}-' + '-'.join(slugify(str(v)) or 'x' for v in options.values())
    base = base[:76].upper()
    sku, n = base, 2
    while sku in taken or ProductVariant.objects.filter(sku=sku).exclude(product=product).exists():
        sku, n = f'{base[:72]}-{n}', n + 1
    return sku


def sync_variants(product, variants):
    """Make the product's variants match the given list (already validated).

    A variant is matched to an existing one by its options, ignoring case and order. Matches are
    updated, new combinations are created, and missing ones are deleted, unless an order uses
    them: those are deactivated so order history keeps pointing at them.
    """
    existing = {v.option_key: v for v in product.variants.all()}
    keep, taken = set(), set()
    # Keep the spelling of option names the product already uses ("Size", not "size").
    spelling = {name.casefold(): name for v in existing.values() for name in v.options}

    for name in {spelling.get(n.casefold(), n) for item in variants for n in item['options']}:
        AttributeName.for_name(name)

    for item in variants:
        options = {spelling.get(k.strip().casefold(), k.strip()): str(v).strip() for k, v in item['options'].items()}
        key = ProductVariant.make_key(options)
        keep.add(key)
        sku = item.get('sku') or None
        if sku and ProductVariant.objects.filter(sku=sku).exclude(product=product, option_key=key).exists():
            raise ValidationError({'variants_input': [f'The SKU {sku} is already used by another variant.']})

        variant = existing.get(key)
        if variant is None:
            variant = ProductVariant(product=product, option_key=key)
        variant.options = options
        variant.price = item.get('price')
        variant.stock = item.get('stock', 0)
        variant.is_active = True
        variant.sku = sku or (variant.sku if variant.pk else _variant_sku(product, options, taken))
        taken.add(variant.sku)
        variant.save()

    for key, variant in existing.items():
        if key in keep:
            continue
        if variant.order_items.exists():
            if variant.is_active:
                variant.is_active = False
                variant.save(update_fields=['is_active'])
        else:
            variant.delete()
