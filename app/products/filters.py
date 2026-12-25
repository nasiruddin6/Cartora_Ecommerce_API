from django.db.models import Q
from rest_framework.exceptions import ValidationError
from rest_framework.filters import BaseFilterBackend

from app.core.filters import parse_bool, parse_number

from .models import Category, ProductVariant
from .selectors import discount_active_q

PARAMS = [
    ('category', 'string', 'Category slug; includes its subcategories.'),
    ('vendor', 'string', 'Vendor slug.'),
    ('brand', 'string', 'Brand slug.'),
    ('min_price', 'number', 'Lowest price after discount.'),
    ('max_price', 'number', 'Highest price after discount.'),
    ('min_rating', 'number', 'Lowest average rating.'),
    ('in_stock', 'boolean', 'Only products in stock (true) or out of stock (false).'),
    ('on_sale', 'boolean', 'Only products with an active discount (true) or without one (false).'),
    ('attr', 'string', 'Attribute or option as Name:Value. Repeat for more, e.g. attr=Color:Red&attr=Size:M.'),
]


def filter_products(queryset, params):
    """Apply the store filters from a query dict (request.GET or request.query_params)."""
    if value := params.get('category'):
        category = Category.objects.filter(slug=value, is_active=True).first()
        queryset = queryset.filter(category_id__in=category.descendant_ids()) if category else queryset.none()
    if value := params.get('vendor'):
        queryset = queryset.filter(vendor__slug=value)
    if value := params.get('brand'):
        queryset = queryset.filter(brand__slug=value)
    if value := params.get('min_price'):
        queryset = queryset.filter(final_price__gte=parse_number('min_price', value))
    if value := params.get('max_price'):
        queryset = queryset.filter(final_price__lte=parse_number('max_price', value))
    if value := params.get('min_rating'):
        queryset = queryset.filter(rating_avg__gte=parse_number('min_rating', value))
    if value := params.get('in_stock'):
        wanted = parse_bool('in_stock', value)
        queryset = queryset.filter(available_stock_db__gt=0) if wanted else queryset.filter(available_stock_db=0)
    if value := params.get('on_sale'):
        queryset = queryset.filter(discount_active_q()) if parse_bool('on_sale', value) else queryset.exclude(discount_active_q())
    for pair in params.getlist('attr'):
        if not pair:
            continue
        if ':' not in pair:
            raise ValidationError({'attr': ['Use Name:Value, for example Color:Red.']})
        key, val = (part.strip() for part in pair.split(':', 1))
        fragment = ProductVariant.make_key({key: val})  # '|color=red|'
        matches = Q(attributes__attribute__key=key.casefold(), attributes__value__iexact=val) | Q(
            variants__is_active=True, variants__option_key__contains=fragment
        )
        queryset = queryset.filter(pk__in=queryset.model.objects.filter(matches).values('pk'))
    return queryset


class ProductFilterBackend(BaseFilterBackend):
    def filter_queryset(self, request, queryset, view):
        return filter_products(queryset, request.query_params)

    def get_schema_operation_parameters(self, view):
        return [{'name': n, 'in': 'query', 'required': False, 'description': d, 'schema': {'type': t}} for n, t, d in PARAMS]
