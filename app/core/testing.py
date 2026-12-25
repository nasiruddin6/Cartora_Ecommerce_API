from django.contrib.auth import get_user_model
from django.core.cache import cache
from rest_framework.test import APITestCase as BaseAPITestCase
from rest_framework_simplejwt.tokens import RefreshToken

User = get_user_model()


class APITestCase(BaseAPITestCase):
    """Clears throttle counters between tests and offers helpers to make users."""

    def setUp(self):
        super().setUp()
        cache.clear()

    @staticmethod
    def make_user(email='customer@example.com', password='S3cure-pass!', role='customer', verified=True, **extra):
        return User.objects.create_user(email, password, role=role, is_verified=verified, **extra)

    def make_admin(self, email='admin@example.com'):
        return User.objects.create_superuser(email, 'S3cure-pass!')

    def make_vendor(self, email='vendor@example.com', shop_name='Northlane Cobblers', approved=True):
        from app.vendors.models import Vendor

        user = self.make_user(email, role='vendor')
        status = Vendor.Status.APPROVED if approved else Vendor.Status.PENDING
        Vendor.objects.create(user=user, shop_name=shop_name, status=status)
        return user

    def auth(self, user):
        token = RefreshToken.for_user(user).access_token
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')

    def logout(self):
        self.client.credentials()

    def error(self, response):
        return response.json()['error']


def make_category(name='Clothing', parent=None, **extra):
    from app.products.models import Category

    return Category.objects.create(name=name, parent=parent, **extra)


def make_product(vendor_user, category=None, name='Linen Shirt', price='50.00', stock=10, variants=None, **extra):
    """A product for vendor_user. variants is a list of (options, stock) or (options, stock, price)."""
    from app.products.models import Product, ProductVariant

    product = Product.objects.create(
        vendor=vendor_user.vendor, category=category or make_category(f'Cat {name}'), name=name, price=price, stock=stock, **extra
    )
    for i, spec in enumerate(variants or []):
        options, qty = spec[0], spec[1]
        ProductVariant.objects.create(
            product=product, sku=f'{product.sku}-{i}', options=options, option_key=ProductVariant.make_key(options),
            stock=qty, price=spec[2] if len(spec) > 2 else None,
        )
    return product


def tiny_png(name='photo.png'):
    from io import BytesIO

    from django.core.files.uploadedfile import SimpleUploadedFile
    from PIL import Image

    buffer = BytesIO()
    Image.new('RGB', (4, 4), (138, 0, 255)).save(buffer, 'PNG')
    return SimpleUploadedFile(name, buffer.getvalue(), content_type='image/png')
