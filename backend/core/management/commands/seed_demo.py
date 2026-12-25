"""Fill an empty database with sample categories, a vendor and products to try the API with."""

from datetime import timedelta

from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction
from django.utils import timezone
from django.utils.crypto import get_random_string

from products.models import AttributeName, Brand, Category, Product, ProductAttribute, ProductVariant
from vendors.models import Vendor

User = get_user_model()

CATALOG = {
    'Clothing': ['Shirts', 'Jackets'],
    'Shoes': ['Boots', 'Sneakers'],
    'Accessories': ['Bags'],
}

PRODUCTS = [
    # name, category, price, discount %, brand, attributes, variants (options, stock) or stock
    ('Linen Camp Shirt', 'Shirts', '48.00', 0, 'Northlane', {'Material': 'Linen', 'Fit': 'Relaxed'},
     [({'Size': s, 'Color': c}, 4) for s in ('S', 'M', 'L') for c in ('White', 'Sand')]),
    ('Waxed Field Jacket', 'Jackets', '160.00', 20, 'Northlane', {'Material': 'Waxed cotton'},
     [({'Size': s}, 3) for s in ('M', 'L', 'XL')]),
    ('Suede Desert Boot', 'Boots', '120.00', 15, 'Cobbler & Co', {'Material': 'Suede', 'Sole': 'Crepe'},
     [({'Size': str(s)}, 2) for s in range(40, 45)]),
    ('Canvas Low Sneaker', 'Sneakers', '65.00', 0, 'Cobbler & Co', {'Material': 'Canvas'}, 12),
    ('Leather Tote', 'Bags', '95.00', 0, None, {'Material': 'Full-grain leather', 'Capacity': '18 L'}, 6),
]


class Command(BaseCommand):
    help = 'Add sample categories, one approved vendor and sample products (for trying the API).'

    def add_arguments(self, parser):
        parser.add_argument('--vendor-email', default='vendor@cartora.example')
        parser.add_argument('--vendor-password', help='Defaults to a random password, printed once.')

    @transaction.atomic
    def handle(self, *args, **options):
        if Product.objects.exists():
            raise CommandError('The database already has products; seed_demo only fills an empty one.')

        password = options['vendor_password'] or get_random_string(14)
        user = User.objects.create_user(
            options['vendor_email'], password, role=User.Role.VENDOR, is_verified=True, first_name='Sample', last_name='Vendor'
        )
        vendor = Vendor.objects.create(
            user=user, shop_name='Northlane Cobblers (sample)', city='Dhaka', status=Vendor.Status.APPROVED,
            approved_at=timezone.now(), description='A sample shop created by seed_demo.',
        )

        categories = {}
        for parent_name, children in CATALOG.items():
            parent = Category.objects.create(name=parent_name)
            for child in children:
                categories[child] = Category.objects.create(name=child, parent=parent)

        for name, category, price, discount, brand, attributes, stock in PRODUCTS:
            product = Product.objects.create(
                vendor=vendor, category=categories[category], name=name, price=price, discount_percent=discount,
                discount_ends_at=timezone.now() + timedelta(days=3) if discount else None,
                brand=Brand.objects.get_or_create(name=brand)[0] if brand else None,
                stock=stock if isinstance(stock, int) else 0,
                description=f'Sample product: {name.lower()}.',
            )
            for attr, value in attributes.items():
                ProductAttribute.objects.create(product=product, attribute=AttributeName.for_name(attr), value=value)
            if not isinstance(stock, int):
                for i, (opts, qty) in enumerate(stock):
                    for opt in opts:
                        AttributeName.for_name(opt)
                    ProductVariant.objects.create(
                        product=product, sku=f'{product.sku}-{i + 1}', options=opts,
                        option_key=ProductVariant.make_key(opts), stock=qty,
                    )

        self.stdout.write(self.style.SUCCESS(f'Added {len(PRODUCTS)} sample products in {len(categories)} categories.'))
        self.stdout.write(f'Sample vendor: {user.email}')
        if not options['vendor_password']:
            self.stdout.write(f'Password (shown once): {password}')
