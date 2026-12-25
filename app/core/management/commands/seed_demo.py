"""Fill an empty database with the sample catalog: 8 vendors and 23 products with photos and sizes."""

from datetime import timedelta
from pathlib import Path

from django.conf import settings
from django.contrib.auth import get_user_model
from django.core.files import File
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction
from django.utils import timezone
from django.utils.crypto import get_random_string

from app.products.models import AttributeName, Category, Product, ProductAttribute, ProductImage, ProductVariant
from app.vendors.models import Vendor
from app.web.sample_data import PRODUCTS, STOCK, VENDORS

User = get_user_model()
IMAGES = Path(settings.BASE_DIR) / 'app' / 'web' / 'static' / 'web' / 'img'

# Top-level categories in menu order, and the sample image for each.
CATEGORIES = [
    ('Women', 'floral-dress'), ('Men', 'check-suit'), ('Shoes', 'derby-shoes'), ('Kids', 'kids-cardigan'),
    ('Seasonal Wear', 'camel-coat'), ('Jewelry & Accessories', 'pearl-necklace'), ('Home & Living', 'accent-armchair'),
    ('Beauty & Health', 'makeup-set'),
]
SUBCATEGORIES = {'curve': ('Curve', 'Women')}
CATEGORY_KEYS = {'women': 'Women', 'men': 'Men', 'shoes': 'Shoes', 'kids': 'Kids', 'seasonal': 'Seasonal Wear',
                 'jewelry': 'Jewelry & Accessories', 'home': 'Home & Living', 'beauty': 'Beauty & Health'}
SIZES = {
    'clothing': ['XS', 'S', 'M', 'L', 'XL', '2XL'],
    'kids': ['2-3Y', '4-5Y', '6-7Y', '8-9Y'],
    'menShoes': ['40', '41', '42', '43', '44'],
    'womenShoes': ['36', '37', '38', '39', '40'],
    'ring': ['5', '6', '7', '8'],
}


def size_kind(product):
    cats = product['categories']
    if product['slug'] == 'halo-ring':
        return 'ring'
    if 'shoes' in cats:
        return 'womenShoes' if 'women' in cats else 'menShoes'
    if 'kids' in cats:
        return 'kids'
    return 'clothing' if ('men' in cats or 'women' in cats) else None


def category_for(product, categories):
    cats = product['categories']
    if 'curve' in cats and cats[0] == 'women' and 'seasonal' not in cats:
        return categories['Curve']
    if 'seasonal' in cats and cats[0] in ('men', 'women'):
        return categories['Seasonal Wear']
    if 'shoes' in cats:
        return categories['Shoes']
    return categories[CATEGORY_KEYS[cats[0]]]


def attach(field, folder, slug):
    path = IMAGES / folder / f'{slug}.webp'
    with path.open('rb') as handle:
        field.save(f'{slug}.webp', File(handle), save=True)


class Command(BaseCommand):
    help = 'Add the sample catalog (8 approved vendors, 23 products with photos and sizes) to an empty database.'

    def add_arguments(self, parser):
        parser.add_argument('--vendor-password', help='Password for every sample vendor. Defaults to a random one, printed once.')

    @transaction.atomic
    def handle(self, *args, **options):
        if Product.objects.exists():
            raise CommandError('The database already has products; seed_demo only fills an empty one.')
        password = options['vendor_password'] or get_random_string(14)

        categories = {}
        for name, image in CATEGORIES:
            category = Category.objects.create(name=name)
            attach(category.image, 'products', image)
            categories[name] = category
        for name, parent in SUBCATEGORIES.values():
            categories[name] = Category.objects.create(name=name, parent=categories[parent])

        vendors = {}
        for data in VENDORS:
            first, _, last = data['owner'].partition(' ')
            user = User.objects.create_user(f'{data["slug"]}@cartora.example', password, role=User.Role.VENDOR,
                                            is_verified=True, first_name=first, last_name=last)
            vendor = Vendor.objects.create(user=user, shop_name=data['name'], description=data['bio'], city='Dhaka',
                                           status=Vendor.Status.APPROVED, approved_at=timezone.now())
            attach(vendor.logo, 'vendors', data['slug'])
            vendors[data['slug']] = vendor

        now = timezone.now()
        weight = AttributeName.for_name('Weight')
        for i, data in enumerate(PRODUCTS):
            stock = STOCK.get(data['slug'], 10)
            kind = size_kind(data)
            product = Product.objects.create(
                vendor=vendors[data['vendor']], category=category_for(data, categories), name=data['name'],
                description=data.get('description', ''), price=data['price'], discount_percent=data['discount'],
                # Every other discount gets an end time, so it also shows in Flash Sales.
                discount_ends_at=now + timedelta(days=3) if data['discount'] and i % 2 == 0 else None,
                stock=0 if kind else stock,
            )
            Product.objects.filter(pk=product.pk).update(created_at=now - timedelta(days=i * 3))
            image = ProductImage(product=product, alt_text=data['name'])
            attach(image.image, 'products', data['slug'])
            if data.get('weight'):
                ProductAttribute.objects.create(product=product, attribute=weight, value=data['weight'])
            if kind:
                size_name = AttributeName.for_name('Size').name
                sizes = SIZES[kind]
                for n, size in enumerate(sizes):
                    size_option = {size_name: size}
                    ProductVariant.objects.create(
                        product=product, sku=f'{product.sku}-{n + 1}', options=size_option,
                        option_key=ProductVariant.make_key(size_option),
                        stock=stock // len(sizes) + (1 if n < stock % len(sizes) else 0),
                    )

        self.stdout.write(self.style.SUCCESS(
            f'Added {len(PRODUCTS)} sample products from {len(VENDORS)} vendors in {len(categories)} categories.'))
        self.stdout.write('Sample vendors sign in as <vendor-slug>@cartora.example, e.g. prince-of-darzi@cartora.example')
        if not options['vendor_password']:
            self.stdout.write(f'Password for every sample vendor (shown once): {password}')
