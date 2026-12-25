from django.utils.crypto import get_random_string
from django.utils.text import slugify


def unique_slug(model, value, instance=None, field='slug', max_length=60):
    """A slug made from value that no other row of model uses yet."""
    base = slugify(value)[:max_length].strip('-') or get_random_string(8).lower()
    slug, n = base, 2
    others = model.objects.all()
    if instance is not None and instance.pk:
        others = others.exclude(pk=instance.pk)
    while others.filter(**{field: slug}).exists():
        suffix = f'-{n}'
        slug = f'{base[: max_length - len(suffix)]}{suffix}'
        n += 1
    return slug
