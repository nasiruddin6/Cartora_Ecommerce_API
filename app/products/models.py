from decimal import ROUND_HALF_UP, Decimal

from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models
from django.utils import timezone
from django.utils.crypto import get_random_string

from app.core.utils import unique_slug

MAX_VARIANT_OPTIONS = 5
MAX_VARIANTS = 100
MAX_IMAGES = 8
CENT = Decimal('0.01')


class Category(models.Model):
    """A product category. Categories nest through parent."""

    name = models.CharField(max_length=80)
    slug = models.SlugField(max_length=90, unique=True, blank=True)
    parent = models.ForeignKey('self', null=True, blank=True, on_delete=models.PROTECT, related_name='children')
    description = models.TextField(blank=True)
    image = models.ImageField(upload_to='categories/', blank=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['name']
        verbose_name_plural = 'categories'
        constraints = [models.UniqueConstraint(fields=['parent', 'name'], name='unique_category_name_per_parent')]

    def __str__(self):
        return self.name

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = unique_slug(Category, self.name, self)
        super().save(*args, **kwargs)

    def descendant_ids(self):
        """This category's id and the ids of every category below it."""
        ids, frontier = [self.pk], [self.pk]
        while frontier:
            frontier = list(Category.objects.filter(parent_id__in=frontier).values_list('pk', flat=True))
            ids += frontier
        return ids


class Brand(models.Model):
    name = models.CharField(max_length=80, unique=True)
    slug = models.SlugField(max_length=90, unique=True, blank=True)

    class Meta:
        ordering = ['name']

    def __str__(self):
        return self.name

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = unique_slug(Brand, self.name, self)
        super().save(*args, **kwargs)


class AttributeName(models.Model):
    """A name vendors have used for an attribute or variant option (Size, Color, Material...).
    Kept for autocomplete; `key` is the case-folded name so "color" and "Color" are one entry."""

    name = models.CharField(max_length=50)
    key = models.CharField(max_length=50, unique=True, editable=False)

    class Meta:
        ordering = ['name']

    def __str__(self):
        return self.name

    def save(self, *args, **kwargs):
        self.key = self.name.strip().casefold()
        super().save(*args, **kwargs)

    @classmethod
    def for_name(cls, name):
        name = name.strip()
        found = cls.objects.filter(key=name.casefold()).first()
        return found or cls.objects.create(name=name)


class Product(models.Model):
    vendor = models.ForeignKey('vendors.Vendor', on_delete=models.CASCADE, related_name='products')
    category = models.ForeignKey(Category, on_delete=models.PROTECT, related_name='products')
    brand = models.ForeignKey(Brand, null=True, blank=True, on_delete=models.SET_NULL, related_name='products')
    name = models.CharField(max_length=150)
    slug = models.SlugField(max_length=170, unique=True, blank=True)
    sku = models.CharField(max_length=40, unique=True, blank=True)
    description = models.TextField(blank=True)
    price = models.DecimalField(max_digits=10, decimal_places=2, validators=[MinValueValidator(CENT)])
    discount_percent = models.PositiveSmallIntegerField(default=0, validators=[MaxValueValidator(90)])
    discount_starts_at = models.DateTimeField(null=True, blank=True)
    discount_ends_at = models.DateTimeField(null=True, blank=True)
    stock = models.PositiveIntegerField(default=0, help_text='Used when the product has no variants.')
    is_active = models.BooleanField(default=True, help_text='Hidden products do not show in the store.')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']
        indexes = [models.Index(fields=['is_active', 'created_at'])]

    def __str__(self):
        return self.name

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = unique_slug(Product, self.name, self, max_length=150)
        if not self.sku:
            self.sku = self._new_sku()
        super().save(*args, **kwargs)

    @staticmethod
    def _new_sku():
        while True:
            sku = f'CRT-{get_random_string(8, "ABCDEFGHJKLMNPQRSTUVWXYZ23456789")}'
            if not Product.objects.filter(sku=sku).exists():
                return sku

    def is_discount_active(self, now=None):
        now = now or timezone.now()
        if not self.discount_percent:
            return False
        if self.discount_starts_at and self.discount_starts_at > now:
            return False
        return not (self.discount_ends_at and self.discount_ends_at <= now)

    def sale_price(self, price=None):
        """The price after the active discount, rounded to the cent."""
        price = self.price if price is None else price
        if not self.is_discount_active():
            return price
        return (price * (100 - self.discount_percent) / 100).quantize(CENT, rounding=ROUND_HALF_UP)

    def active_variants(self):
        return [v for v in self.variants.all() if v.is_active]

    @property
    def has_variants(self):
        return bool(self.active_variants())

    @property
    def available_stock(self):
        variants = self.active_variants()
        return sum(v.stock for v in variants) if variants else self.stock


class ProductImage(models.Model):
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='images')
    image = models.ImageField(upload_to='products/')
    alt_text = models.CharField(max_length=150, blank=True)
    position = models.PositiveSmallIntegerField(default=0)

    class Meta:
        ordering = ['position', 'id']

    def __str__(self):
        return f'{self.product} image {self.position}'


class ProductAttribute(models.Model):
    """A fact about the product, such as Material: Cotton."""

    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='attributes')
    attribute = models.ForeignKey(AttributeName, on_delete=models.PROTECT, related_name='product_values')
    value = models.CharField(max_length=120)

    class Meta:
        ordering = ['attribute__name']
        constraints = [models.UniqueConstraint(fields=['product', 'attribute'], name='unique_attribute_per_product')]

    def __str__(self):
        return f'{self.attribute}: {self.value}'


class ProductVariant(models.Model):
    """One buyable combination of options, such as Size M + Color Red, with its own stock.
    A variant that appears on an order is deactivated instead of deleted."""

    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='variants')
    sku = models.CharField(max_length=80, unique=True)
    options = models.JSONField(help_text='Option name to value, e.g. {"Size": "M", "Color": "Red"}.')
    option_key = models.CharField(max_length=600, editable=False, help_text='Case-folded options, for matching.')
    price = models.DecimalField(
        max_digits=10, decimal_places=2, null=True, blank=True, validators=[MinValueValidator(CENT)],
        help_text="Leave empty to use the product's price.",
    )
    stock = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['id']
        constraints = [models.UniqueConstraint(fields=['product', 'option_key'], name='unique_variant_options')]

    def __str__(self):
        return f'{self.product} ({self.label})'

    @property
    def label(self):
        return ' / '.join(f'{k}: {v}' for k, v in self.options.items())

    @property
    def base_price(self):
        return self.price if self.price is not None else self.product.price

    @property
    def sale_price(self):
        return self.product.sale_price(self.base_price)

    @staticmethod
    def make_key(options):
        """'|color=red|size=m|': sorted and case-folded, so the same options always match."""
        parts = sorted(f'{k.strip().casefold()}={str(v).strip().casefold()}' for k, v in options.items())
        return '|' + '|'.join(parts) + '|'
