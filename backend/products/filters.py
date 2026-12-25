import django_filters
from django.db.models import Q
from rest_framework.exceptions import ValidationError

from .models import Category, ProductVariant
from .selectors import discount_active_q


class ProductFilter(django_filters.FilterSet):
    category = django_filters.CharFilter(method='filter_category', help_text='Category slug; includes its subcategories.')
    vendor = django_filters.CharFilter(field_name='vendor__slug', help_text='Vendor slug.')
    brand = django_filters.CharFilter(field_name='brand__slug', help_text='Brand slug.')
    min_price = django_filters.NumberFilter(field_name='final_price', lookup_expr='gte')
    max_price = django_filters.NumberFilter(field_name='final_price', lookup_expr='lte')
    min_rating = django_filters.NumberFilter(field_name='rating_avg', lookup_expr='gte')
    in_stock = django_filters.BooleanFilter(method='filter_in_stock')
    on_sale = django_filters.BooleanFilter(method='filter_on_sale')
    attr = django_filters.CharFilter(
        method='filter_attr',
        help_text='Attribute or option, as Name:Value. Repeat for more, e.g. attr=Color:Red&attr=Size:M.',
    )

    def filter_category(self, queryset, name, value):
        category = Category.objects.filter(slug=value, is_active=True).first()
        if category is None:
            return queryset.none()
        return queryset.filter(category_id__in=category.descendant_ids())

    def filter_in_stock(self, queryset, name, value):
        return queryset.filter(available_stock_db__gt=0) if value else queryset.filter(available_stock_db=0)

    def filter_on_sale(self, queryset, name, value):
        return queryset.filter(discount_active_q()) if value else queryset.exclude(discount_active_q())

    def filter_attr(self, queryset, name, value):
        for pair in self.request.query_params.getlist('attr'):
            if ':' not in pair:
                raise ValidationError({'attr': ['Use Name:Value, for example Color:Red.']})
            key, val = (part.strip() for part in pair.split(':', 1))
            fragment = ProductVariant.make_key({key: val})  # '|color=red|'
            matches = Q(attributes__attribute__key=key.casefold(), attributes__value__iexact=val) | Q(
                variants__is_active=True, variants__option_key__contains=fragment
            )
            queryset = queryset.filter(pk__in=queryset.model.objects.filter(matches).values('pk'))
        return queryset
