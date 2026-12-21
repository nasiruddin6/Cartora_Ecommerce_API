import { matchesSearch } from '../utils/search'
import { PRODUCT_DETAILS } from './productDetails'
import { getSizes } from './sizes'
import { getVendor, VENDORS } from './vendors'

// Sample catalog used until the products API is connected.
// Names, prices, ratings and vendors here are placeholders.
const images = import.meta.glob('../assets/images/products/*.webp', {
  eager: true,
  import: 'default',
})

export const productImage = (slug) => images[`../assets/images/products/${slug}.webp`]

const RAW_PRODUCTS = [
  { slug: 'bomber-jacket', name: 'Men’s Bomber Jacket', vendor: 'prince-of-darzi', price: 28, discount: 10, rating: 4.4, reviews: 20, customizable: true, categories: ['men', 'seasonal'] },
  { slug: 'floral-dress', name: 'Floral Wrap Dress', vendor: 'rose-and-thread', price: 42, discount: 15, rating: 4.5, reviews: 34, customizable: true, categories: ['women'] },
  { slug: 'derby-shoes', name: 'Leather Derby Shoes', vendor: 'northlane-cobblers', price: 75, discount: 20, rating: 4.3, reviews: 18, customizable: false, categories: ['shoes', 'men'] },
  { slug: 'camel-coat', name: 'Belted Camel Coat', vendor: 'atelier-noor', price: 96, discount: 25, rating: 4.6, reviews: 41, customizable: true, categories: ['women', 'seasonal'] },
  { slug: 'check-suit', name: 'Three-Piece Check Suit', vendor: 'prince-of-darzi', price: 180, discount: 0, rating: 4.9, reviews: 62, customizable: true, categories: ['men'] },
  { slug: 'red-gown', name: 'Crimson Evening Gown', vendor: 'atelier-noor', price: 135, discount: 0, rating: 4.9, reviews: 57, customizable: true, categories: ['women', 'curve'] },
  { slug: 'pearl-necklace', name: 'Classic Pearl Necklace', vendor: 'lumen-jewels', price: 64, discount: 0, rating: 4.8, reviews: 45, customizable: false, categories: ['jewelry'] },
  { slug: 'accent-armchair', name: 'Amber Accent Armchair', vendor: 'casa-mira', price: 220, discount: 0, rating: 4.8, reviews: 29, customizable: false, categories: ['home'] },
  { slug: 'leather-jacket', name: 'Leather Biker Jacket', vendor: 'northlane-cobblers', price: 120, discount: 10, rating: 4.5, reviews: 38, customizable: false, categories: ['men', 'seasonal'] },
  { slug: 'shirt-dress', name: 'Belted Shirt Dress', vendor: 'rose-and-thread', price: 48, discount: 0, rating: 4.6, reviews: 26, customizable: true, categories: ['women', 'curve'] },
  { slug: 'denim-blouse', name: 'Dotted Denim Blouse', vendor: 'rose-and-thread', price: 32, discount: 0, rating: 4.2, reviews: 15, customizable: true, categories: ['women', 'curve'] },
  { slug: 'knit-poncho', name: 'Fringed Knit Poncho', vendor: 'atelier-noor', price: 38, discount: 5, rating: 4.4, reviews: 22, customizable: false, categories: ['women', 'seasonal', 'curve'] },
  { slug: 'field-jacket', name: 'Utility Field Jacket', vendor: 'atelier-noor', price: 68, discount: 0, rating: 4.3, reviews: 17, customizable: false, categories: ['women', 'seasonal'] },
  { slug: 'lounge-set', name: 'Sunshine Lounge Set', vendor: 'rose-and-thread', price: 54, discount: 0, rating: 4.1, reviews: 12, customizable: false, categories: ['women'] },
  { slug: 'white-tee', name: 'Everyday White Tee', vendor: 'prince-of-darzi', price: 14, discount: 0, rating: 4.5, reviews: 71, customizable: true, categories: ['men'] },
  { slug: 'dress-shirts', name: 'Tailored Dress Shirt', vendor: 'prince-of-darzi', price: 36, discount: 0, rating: 4.7, reviews: 33, customizable: true, categories: ['men'] },
  { slug: 'denim-jacket', name: 'Collared Denim Jacket', vendor: 'northlane-cobblers', price: 58, discount: 0, rating: 4.4, reviews: 24, customizable: false, categories: ['men', 'seasonal'] },
  { slug: 'floral-heels', name: 'Floral Stiletto Heels', vendor: 'northlane-cobblers', price: 62, discount: 10, rating: 4.2, reviews: 19, customizable: false, categories: ['shoes', 'women'] },
  { slug: 'kids-cardigan', name: 'Kids’ Cardigan Set', vendor: 'little-loom', price: 30, discount: 0, rating: 4.7, reviews: 28, customizable: true, categories: ['kids'] },
  { slug: 'kids-tee', name: 'Kids’ Cotton Tee', vendor: 'little-loom', price: 12, discount: 5, rating: 4.3, reviews: 16, customizable: true, categories: ['kids'] },
  { slug: 'halo-ring', name: 'Halo Engagement Ring', vendor: 'lumen-jewels', price: 340, discount: 0, rating: 4.7, reviews: 31, customizable: true, categories: ['jewelry'] },
  { slug: 'linen-bedding', name: 'Soft Linen Bedding', vendor: 'casa-mira', price: 88, discount: 15, rating: 4.4, reviews: 21, customizable: false, categories: ['home'] },
  { slug: 'makeup-set', name: 'Rose Glow Makeup Set', vendor: 'velvet-beauty', price: 45, discount: 10, rating: 4.5, reviews: 36, customizable: false, categories: ['beauty'] },
]

const DEFAULT_STOCK = 10
const STOCK_BY_SLUG = { 'red-gown': 3, 'halo-ring': 2, 'lounge-set': 0, 'floral-heels': 0 }

/** Size chart a product uses, or null when it has no sizes. */
const getSizeKind = ({ slug, categories }) => {
  if (slug === 'halo-ring') return 'ring'
  if (categories.includes('shoes')) return categories.includes('women') ? 'womenShoes' : 'menShoes'
  if (categories.includes('kids')) return 'kids'
  return categories.includes('men') || categories.includes('women') ? 'clothing' : null
}

export const PRODUCTS = RAW_PRODUCTS.map((product) => ({
  ...product,
  ...PRODUCT_DETAILS[product.slug],
  sizeKind: getSizeKind(product),
  sizes: getSizes(getSizeKind(product)),
  vendor: getVendor(product.vendor),
  stock: STOCK_BY_SLUG[product.slug] ?? DEFAULT_STOCK,
  image: productImage(product.slug),
}))

export const getProduct = (slug) => PRODUCTS.find((product) => product.slug === slug)

export const getHotDeals = () => PRODUCTS.filter((product) => product.discount > 0)

export const getTopRated = () =>
  PRODUCTS.toSorted((a, b) => b.rating - a.rating || b.reviews - a.reviews)

// Most reviewed first, then by rating.
export const getTopProducts = () =>
  PRODUCTS.toSorted((a, b) => b.reviews - a.reviews || b.rating - a.rating)

// The sample catalog lists the oldest products first.
// TODO: sort by the date a product was added once the API provides it.
export const getNewArrivals = () => PRODUCTS.toReversed()

/** Vendors ranked by the average rating of their products, weighted by review count. */
export const getTopVendors = () => {
  const score = (vendor) => {
    const products = getByVendor(vendor.slug)
    const reviews = products.reduce((sum, { reviews: count }) => sum + count, 0)
    const total = products.reduce((sum, { rating, reviews: count }) => sum + rating * count, 0)
    return reviews ? total / reviews : 0
  }
  return VENDORS.toSorted((a, b) => score(b) - score(a))
}

export const getByCategory = (category, products = PRODUCTS) =>
  products.filter((product) => product.categories.includes(category))

export const getByVendor = (vendorSlug) =>
  PRODUCTS.filter((product) => product.vendor.slug === vendorSlug)

export const searchProducts = (query, products = PRODUCTS) =>
  products.filter((product) =>
    matchesSearch(query, [product.name, product.vendor.name, ...product.categories]),
  )
