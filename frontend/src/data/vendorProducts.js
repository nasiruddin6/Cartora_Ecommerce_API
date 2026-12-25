import { roundToCents } from '../utils/pricing'
import { todayInputValue } from '../utils/dates'
import { CATEGORIES } from './categories'
import { getByVendor, productImage } from './products'
import { getSizes } from './sizes'

// Products a vendor manages in the vendor area. Until the products API is connected they
// start from the sample shop's catalogue items and are saved in this browser only.

export const PRODUCT_PAGE_SIZE = 12
export const LOW_STOCK = 3

export const PRODUCT_LIMITS = {
  nameMin: 3,
  nameMax: 80,
  descriptionMin: 20,
  descriptionMax: 1000,
  priceMax: 100_000,
  stockMax: 10_000,
  weightMax: 100_000,
  discountMax: 90,
  images: 6,
}

export const SIZE_CHART_OPTIONS = [
  ['clothing', 'Clothing (XS to 3XL)'],
  ['kids', 'Kids (by age)'],
  ['menShoes', 'Men’s shoes (US)'],
  ['womenShoes', 'Women’s shoes (US)'],
  ['ring', 'Ring sizes'],
]

export const PRODUCT_FILTERS = [
  ['inStock', 'In stock'],
  ['low', 'Low stock'],
  ['out', 'Out of stock'],
  ['discounted', 'On discount'],
  ['hidden', 'Hidden from shop'],
]

export const categoryLabel = (slug) => CATEGORIES.find((category) => category.slug === slug)?.label ?? slug

const CATALOG_PREFIX = 'catalog:'

/** Catalogue images are kept as references, because built asset URLs change between releases. */
export const imageSrc = (image) =>
  image?.startsWith(CATALOG_PREFIX) ? productImage(image.slice(CATALOG_PREFIX.length)) : image

/** A discount counts until the end of its last day, or forever when there is no end date. */
export const isDiscountActive = ({ discount, discountEnds }) =>
  discount > 0 && (!discountEnds || discountEnds >= todayInputValue())

export const vendorSalePrice = (product) =>
  isDiscountActive(product) ? roundToCents(product.price * (1 - product.discount / 100)) : product.price

export const matchesProductFilter = (product, filter) => {
  switch (filter) {
    case 'inStock':
      return product.stock > 0
    case 'low':
      return product.stock > 0 && product.stock <= LOW_STOCK
    case 'out':
      return product.stock === 0
    case 'discounted':
      return isDiscountActive(product)
    case 'hidden':
      return product.hidden
    default:
      return true
  }
}

/** '900 g' or '1.1 kg' from the sample details, in whole grams. */
const toGrams = (weight = '') => {
  const amount = Number.parseFloat(weight)
  if (!Number.isFinite(amount)) return 0
  return Math.round(weight.trim().endsWith('kg') ? amount * 1000 : amount)
}

const DAY = 86_400_000

export const sampleVendorProducts = (vendorSlug) =>
  getByVendor(vendorSlug).map((product, index) => ({
    id: product.slug,
    name: product.name,
    description: product.description ?? '',
    price: product.price,
    category: product.categories[0],
    stock: product.stock,
    weight: toGrams(product.weight),
    images: [`${CATALOG_PREFIX}${product.slug}`],
    sizeKind: product.sizeKind ?? '',
    sizes: getSizes(product.sizeKind),
    discount: product.discount,
    discountEnds: '',
    mixDesign: product.customizable,
    customDesign: product.customizable,
    hidden: false,
    rating: product.rating,
    reviews: product.reviews,
    createdAt: Date.now() - (index + 1) * 9 * DAY,
  }))
