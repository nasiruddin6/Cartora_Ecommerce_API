import { useEffect, useState } from 'react'
import { EVENTS } from '../data/events'
import { getProduct } from '../data/products'
import { readList, writeList } from '../utils/storage'
import { ShopContext } from './shopContext'

const CART_KEY = 'cartora:cart'
const WISHLIST_KEY = 'cartora:wishlist'
const EVENTS_KEY = 'cartora:event-items'

const toWholeNumber = (value) => Math.max(1, Math.trunc(value) || 1)

/** Each size of a product is its own cart item. */
const getItemId = (slug, size) => (size ? `${slug}:${size}` : slug)

/** Units of a product still available once the cart, except `exceptId`, is counted. */
const getAvailable = (cart, slug, exceptId) =>
  cart.reduce(
    (left, item) => (item.slug === slug && item.id !== exceptId ? left - item.quantity : left),
    getProduct(slug)?.stock ?? 0,
  )

/** Adds to the cart. Unknown products, invalid sizes and sold-out products change nothing. */
const addItem = (cart, { slug, size = null, quantity }) => {
  const product = getProduct(slug)
  if (!product) return cart
  if (product.sizes.length > 0 ? !product.sizes.includes(size) : size) return cart

  const added = Math.min(toWholeNumber(quantity), getAvailable(cart, slug))
  if (added < 1) return cart

  const id = getItemId(slug, size)
  return cart.some((item) => item.id === id)
    ? cart.map((item) => (item.id === id ? { ...item, quantity: item.quantity + added } : item))
    : [...cart, { id, slug, size, quantity: added }]
}

// Saved items can be out of date, so each one is checked again.
const loadCart = () => readList(CART_KEY).reduce((cart, item) => addItem(cart, item ?? {}), [])

const loadWishlist = () => readList(WISHLIST_KEY).filter((slug) => getProduct(slug))

// Products picked for an event, saved as `{ eventId, slug }`.
const loadEventItems = () =>
  readList(EVENTS_KEY).filter(
    (item) => EVENTS.some(({ id }) => id === item?.eventId) && getProduct(item.slug),
  )

// TODO: sync with the cart and wishlist APIs once the backend is ready.
export default function ShopProvider({ children }) {
  const [cart, setCart] = useState(loadCart)
  const [wishlist, setWishlist] = useState(loadWishlist)
  const [eventItems, setEventItems] = useState(loadEventItems)

  useEffect(() => writeList(CART_KEY, cart), [cart])
  useEffect(() => writeList(WISHLIST_KEY, wishlist), [wishlist])
  useEffect(() => writeList(EVENTS_KEY, eventItems), [eventItems])

  const addToCart = (slug, { size, quantity } = {}) =>
    setCart((current) => addItem(current, { slug, size, quantity }))

  const setQuantity = (id, quantity) =>
    setCart((current) =>
      current.map((item) =>
        item.id === id
          ? {
              ...item,
              quantity: Math.min(toWholeNumber(quantity), getAvailable(current, item.slug, id)),
            }
          : item,
      ),
    )

  const removeFromCart = (...ids) =>
    setCart((current) => current.filter((item) => !ids.includes(item.id)))

  const toggleWishlist = (slug) =>
    setWishlist((current) =>
      current.includes(slug) ? current.filter((item) => item !== slug) : [...current, slug],
    )

  const isInEvent = (eventId, slug) =>
    eventItems.some((item) => item.eventId === eventId && item.slug === slug)

  const addToEvent = (eventId, slug) =>
    setEventItems((current) =>
      current.some((item) => item.eventId === eventId && item.slug === slug)
        ? current
        : [...current, { eventId, slug }],
    )

  const value = {
    cartLines: cart.map(({ id, slug, size, quantity }) => ({
      id,
      product: getProduct(slug),
      size,
      quantity,
      maxQuantity: getAvailable(cart, slug, id),
    })),
    wishlistProducts: wishlist.map(getProduct),
    isInCart: (slug) => cart.some((item) => item.slug === slug),
    isInWishlist: (slug) => wishlist.includes(slug),
    getAvailable: (slug) => getAvailable(cart, slug),
    addToCart,
    setQuantity,
    removeFromCart,
    toggleWishlist,
    isInEvent,
    addToEvent,
    getEventProducts: (eventId) =>
      eventItems.filter((item) => item.eventId === eventId).map((item) => getProduct(item.slug)),
    removeFromEvent: (eventId, slug) =>
      setEventItems((current) =>
        current.filter((item) => !(item.eventId === eventId && item.slug === slug)),
      ),
  }

  return <ShopContext value={value}>{children}</ShopContext>
}
