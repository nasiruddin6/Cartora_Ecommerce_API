"""Query-string filtering for list endpoints, written in plain Django (no extra package)."""

from django.core.exceptions import FieldDoesNotExist
from django.db import models
from rest_framework.exceptions import ValidationError
from rest_framework.filters import BaseFilterBackend

TRUE, FALSE = {'true', '1', 'yes'}, {'false', '0', 'no'}


def parse_bool(name, value):
    value = value.strip().lower()
    if value in TRUE:
        return True
    if value in FALSE:
        return False
    raise ValidationError({name: ['Use true or false.']})


def parse_number(name, value):
    try:
        return float(value)
    except ValueError:
        raise ValidationError({name: ['Enter a number.']}) from None


def model_field(model, path):
    field = None
    for part in path.split('__'):
        try:
            field = model._meta.get_field(part)
        except FieldDoesNotExist:
            return None
        model = field.related_model or model
    return field


class FieldFilterBackend(BaseFilterBackend):
    """Filters on exact field values listed in a view's `filter_fields`, e.g. ?status=pending.
    A field path such as order__status is exposed as order_status."""

    @staticmethod
    def params(view):
        return {path.replace('__', '_'): path for path in getattr(view, 'filter_fields', [])}

    def filter_queryset(self, request, queryset, view):
        for param, path in self.params(view).items():
            value = request.query_params.get(param)
            if value in (None, ''):
                continue
            field = model_field(queryset.model, path)
            if isinstance(field, models.BooleanField):
                value = parse_bool(param, value)
            elif field is not None and getattr(field, 'choices', None) and value not in {str(c[0]) for c in field.choices}:
                raise ValidationError({param: [f'Choose one of: {", ".join(str(c[0]) for c in field.choices)}.']})
            queryset = queryset.filter(**{path: value})
        return queryset

    def get_schema_operation_parameters(self, view):
        try:
            model = view.get_queryset().model
        except Exception:
            model = None
        out = []
        for param, path in self.params(view).items():
            field = model_field(model, path) if model else None
            schema = {'type': 'boolean'} if isinstance(field, models.BooleanField) else {'type': 'string'}
            if field is not None and getattr(field, 'choices', None):
                schema['enum'] = [c[0] for c in field.choices]
            out.append({'name': param, 'in': 'query', 'required': False, 'schema': schema})
        return out
