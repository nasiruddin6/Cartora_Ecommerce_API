// Sample catalog used until the products API is connected.
// Names, prices, ratings and vendors here are placeholders.
const images = import.meta.glob('../assets/images/products/*.webp', {
  eager: true,
  import: 'default',
})

export const productImage = (slug) => images[`../assets/images/products/${slug}.webp`]

const RAW_PRODUCTS = [
  { slug: 'bomber-jacket', name: 'Men’s Bomber Jacket', vendor: 'Prince of Darzi', price: 28, discount: 10, rating: 4.4, reviews: 20, customizable: true, categories: ['men', 'seasonal'] },
  { slug: 'floral-dress', name: 'Floral Wrap Dress', vendor: 'Rose & Thread', price: 42, discount: 15, rating: 4.5, reviews: 34, customizable: true, categories: ['women'] },
  { slug: 'derby-shoes', name: 'Leather Derby Shoes', vendor: 'Northlane Cobblers', price: 75, discount: 20, rating: 4.3, reviews: 18, customizable: false, categories: ['shoes', 'men'] },
  { slug: 'camel-coat', name: 'Belted Camel Coat', vendor: 'Atelier Noor', price: 96, discount: 25, rating: 4.6, reviews: 41, customizable: true, categories: ['women', 'seasonal'] },
  { slug: 'check-suit', name: 'Three-Piece Check Suit', vendor: 'Prince of Darzi', price: 180, discount: 0, rating: 4.9, reviews: 62, customizable: true, categories: ['men'] },
  { slug: 'red-gown', name: 'Crimson Evening Gown', vendor: 'Atelier Noor', price: 135, discount: 0, rating: 4.9, reviews: 57, customizable: true, categories: ['women', 'curve'] },
  { slug: 'pearl-necklace', name: 'Classic Pearl Necklace', vendor: 'Lumen Jewels', price: 64, discount: 0, rating: 4.8, reviews: 45, customizable: false, categories: ['jewelry'] },
  { slug: 'accent-armchair', name: 'Amber Accent Armchair', vendor: 'Casa Mira', price: 220, discount: 0, rating: 4.8, reviews: 29, customizable: false, categories: ['home'] },
  { slug: 'leather-jacket', name: 'Leather Biker Jacket', vendor: 'Northlane Cobblers', price: 120, discount: 10, rating: 4.5, reviews: 38, customizable: false, categories: ['men', 'seasonal'] },
  { slug: 'shirt-dress', name: 'Belted Shirt Dress', vendor: 'Rose & Thread', price: 48, discount: 0, rating: 4.6, reviews: 26, customizable: true, categories: ['women', 'curve'] },
  { slug: 'denim-blouse', name: 'Dotted Denim Blouse', vendor: 'Rose & Thread', price: 32, discount: 0, rating: 4.2, reviews: 15, customizable: true, categories: ['women', 'curve'] },
  { slug: 'knit-poncho', name: 'Fringed Knit Poncho', vendor: 'Atelier Noor', price: 38, discount: 5, rating: 4.4, reviews: 22, customizable: false, categories: ['women', 'seasonal', 'curve'] },
  { slug: 'field-jacket', name: 'Utility Field Jacket', vendor: 'Atelier Noor', price: 68, discount: 0, rating: 4.3, reviews: 17, customizable: false, categories: ['women', 'seasonal'] },
  { slug: 'lounge-set', name: 'Sunshine Lounge Set', vendor: 'Rose & Thread', price: 54, discount: 0, rating: 4.1, reviews: 12, customizable: false, categories: ['women'] },
  { slug: 'white-tee', name: 'Everyday White Tee', vendor: 'Prince of Darzi', price: 14, discount: 0, rating: 4.5, reviews: 71, customizable: true, categories: ['men'] },
  { slug: 'dress-shirts', name: 'Tailored Dress Shirt', vendor: 'Prince of Darzi', price: 36, discount: 0, rating: 4.7, reviews: 33, customizable: true, categories: ['men'] },
  { slug: 'denim-jacket', name: 'Collared Denim Jacket', vendor: 'Northlane Cobblers', price: 58, discount: 0, rating: 4.4, reviews: 24, customizable: false, categories: ['men', 'seasonal'] },
  { slug: 'floral-heels', name: 'Floral Stiletto Heels', vendor: 'Northlane Cobblers', price: 62, discount: 10, rating: 4.2, reviews: 19, customizable: false, categories: ['shoes', 'women'] },
  { slug: 'kids-cardigan', name: 'Kids’ Cardigan Set', vendor: 'Little Loom', price: 30, discount: 0, rating: 4.7, reviews: 28, customizable: true, categories: ['kids'] },
  { slug: 'kids-tee', name: 'Kids’ Cotton Tee', vendor: 'Little Loom', price: 12, discount: 5, rating: 4.3, reviews: 16, customizable: true, categories: ['kids'] },
  { slug: 'halo-ring', name: 'Halo Engagement Ring', vendor: 'Lumen Jewels', price: 340, discount: 0, rating: 4.7, reviews: 31, customizable: true, categories: ['jewelry'] },
  { slug: 'linen-bedding', name: 'Soft Linen Bedding', vendor: 'Casa Mira', price: 88, discount: 15, rating: 4.4, reviews: 21, customizable: false, categories: ['home'] },
  { slug: 'makeup-set', name: 'Rose Glow Makeup Set', vendor: 'Velvet Beauty', price: 45, discount: 10, rating: 4.5, reviews: 36, customizable: false, categories: ['beauty'] },
]

export const PRODUCTS = RAW_PRODUCTS.map((product) => ({
  ...product,
  image: productImage(product.slug),
}))

export const getHotDeals = () => PRODUCTS.filter((product) => product.discount > 0)

export const getTopRated = () =>
  PRODUCTS.toSorted((a, b) => b.rating - a.rating || b.reviews - a.reviews)

export const getByCategory = (category) =>
  PRODUCTS.filter((product) => product.categories.includes(category))

const toWords = (text) =>
  text
    .toLowerCase()
    .replace(/['’]s?\b/g, '')
    .split(/[^a-z0-9]+/)
    .filter(Boolean)

/**
 * Matches products where every search word starts a word in the name, vendor
 * or category, so "men" does not match "women".
 */
export const searchProducts = (query) => {
  const searchWords = toWords(query)
  if (searchWords.length === 0) return []

  return PRODUCTS.filter((product) => {
    const productWords = toWords(
      [product.name, product.vendor, ...product.categories].join(' '),
    )
    return searchWords.every((searchWord) =>
      productWords.some((word) => word.startsWith(searchWord)),
    )
  })
}
