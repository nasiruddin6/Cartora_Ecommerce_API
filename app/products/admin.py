from django.contrib import admin

from .models import AttributeName, Brand, Category, Product, ProductAttribute, ProductImage, ProductVariant


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ['name', 'parent', 'is_active']
    list_filter = ['is_active']
    search_fields = ['name']
    prepopulated_fields = {'slug': ['name']}


@admin.register(Brand)
class BrandAdmin(admin.ModelAdmin):
    search_fields = ['name']
    prepopulated_fields = {'slug': ['name']}


@admin.register(AttributeName)
class AttributeNameAdmin(admin.ModelAdmin):
    search_fields = ['name']


class ImageInline(admin.TabularInline):
    model = ProductImage
    extra = 0


class AttributeInline(admin.TabularInline):
    model = ProductAttribute
    extra = 0
    autocomplete_fields = ['attribute']


class VariantInline(admin.TabularInline):
    model = ProductVariant
    extra = 0
    fields = ['sku', 'options', 'price', 'stock', 'is_active']


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ['name', 'vendor', 'category', 'price', 'discount_percent', 'stock', 'is_active', 'created_at']
    list_filter = ['is_active', 'category', 'vendor']
    search_fields = ['name', 'sku', 'vendor__shop_name']
    prepopulated_fields = {'slug': ['name']}
    inlines = [ImageInline, AttributeInline, VariantInline]
