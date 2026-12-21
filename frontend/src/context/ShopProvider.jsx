import { useEffect, useState } from 'react'
import { getProduct } from '../data/products'
import { ShopContext } from './shopContext'

const CART_KEY = 'cartora:cart'
const WISHLIST_KEY = 'cartora:wishlist'

const readList = (key) => {
  try {
    const value = JSON.parse(localStorage.getItem(key))
    return Array.isArray(value) ? value : []
  } catch {
    return []
  }
}

const writeList = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Storage can be full or blocked. The lists still work until the page reloads.
  }
}

const clampQuantity = (quantity, stock) => Math.min(Math.max(1, Math.trunc(quantity) || 1), stock)

// Saved items can be out of date: drop unknown or sold-out products.
const loadCart = () =>
  readList(CART_KEY).flatMap((item) => {
    const product = getProduct(item?.slug)
    if (!product?.stock) return []
    return [{ slug: product.slug, quantity: clampQuantity(item.quantity, product.stock) }]
  })

const loadWishlist = () => readList(WISHLIST_KEY).filter((slug) => getProduct(slug))

// TODO: sync with the cart and wishlist APIs once the backend is ready.
export default function ShopProvider({ children }) {
  const [cart, setCart] = useState(loadCart)
  const [wishlist, setWishlist] = useState(loadWishlist)

  useEffect(() => writeList(CART_KEY, cart), [cart])
  useEffect(() => writeList(WISHLIST_KEY, wishlist), [wishlist])

  const addToCart = (slug) =>
    setCart((current) =>
      current.some((item) => item.slug === slug) || !getProduct(slug)?.stock
        ? current
        : [...current, { slug, quantity: 1 }],
    )

  const setQuantity = (slug, quantity) =>
    setCart((current) =>
      current.map((item) =>
        item.slug === slug
          ? { ...item, quantity: clampQuantity(quantity, getProduct(slug).stock) }
          : item,
      ),
    )

  const removeFromCart = (...slugs) =>
    setCart((current) => current.filter((item) => !slugs.includes(item.slug)))

  const toggleWishlist = (slug) =>
    setWishlist((current) =>
      current.includes(slug) ? current.filter((item) => item !== slug) : [...current, slug],
    )

  const value = {
    cartLines: cart.map(({ slug, quantity }) => ({ product: getProduct(slug), quantity })),
    wishlistProducts: wishlist.map(getProduct),
    isInCart: (slug) => cart.some((item) => item.slug === slug),
    isInWishlist: (slug) => wishlist.includes(slug),
    addToCart,
    setQuantity,
    removeFromCart,
    toggleWishlist,
  }

  return <ShopContext value={value}>{children}</ShopContext>
}
