import { useEffect, useState } from 'react'
import { getVendor } from '../data/vendors'
import {
  nextSteps,
  ORDER_STEPS,
  PREVIEW_VENDOR,
  SAMPLE_CUSTOM_REQUESTS,
  SAMPLE_CUSTOMER_CHATS,
  SAMPLE_VENDOR_ORDERS,
} from '../data/vendorPortal'
import { sampleVendorProducts } from '../data/vendorProducts'
import { sampleVendorProfile, sampleVendorShowrooms, vendorWallet } from '../data/vendorAccount'
import { AccountAreaContext, VENDOR_PATHS } from './accountArea'
import { readList, writeList } from '../utils/storage'
import { VendorContext } from './vendorContext'

const ORDERS_KEY = 'cartora:vendor-orders'
const REQUESTS_KEY = 'cartora:vendor-requests'
const PRODUCTS_KEY = 'cartora:vendor-products'
const PROFILE_KEY = 'cartora:vendor-profile'
const SHOWROOMS_KEY = 'cartora:vendor-showrooms'
const CARDS_KEY = 'cartora:vendor-cards'

// Saved lists from an older shape are dropped, and the samples load instead.
const loadOrders = () => {
  const saved = readList(ORDERS_KEY).filter((order) => order?.customer?.name && ORDER_STEPS.includes(order.status))
  return saved.length > 0 ? saved : SAMPLE_VENDOR_ORDERS
}

const loadRequests = () => {
  const saved = readList(REQUESTS_KEY).filter((request) => request?.customer?.name && request.status)
  return saved.length > 0 ? saved : SAMPLE_CUSTOM_REQUESTS
}

// An empty saved list is kept: the vendor may have deleted every product.
const loadProducts = () => {
  if (localStorage.getItem(PRODUCTS_KEY) === null) return sampleVendorProducts(PREVIEW_VENDOR)
  return readList(PRODUCTS_KEY).filter((product) => product?.id && product.name && Array.isArray(product.images))
}

const loadProfile = () => {
  const sample = sampleVendorProfile(PREVIEW_VENDOR)
  try {
    const saved = JSON.parse(localStorage.getItem(PROFILE_KEY))
    return saved && typeof saved === 'object' ? { ...sample, ...saved } : sample
  } catch {
    return sample
  }
}

const loadShowrooms = () => {
  if (localStorage.getItem(SHOWROOMS_KEY) === null) return sampleVendorShowrooms(PREVIEW_VENDOR)
  return readList(SHOWROOMS_KEY).filter((showroom) => showroom?.id && showroom.name && showroom.hours)
}

// Only the brand, last four digits and expiry are kept, never the full number or CVC.
const loadCards = () => readList(CARDS_KEY).filter((card) => card?.id && /^\d{4}$/.test(card.last4))

const byNewest = (key) => (a, b) => b[key] - a[key]

/**
 * The vendor area of one shop. Until sign in is connected it previews a sample shop.
 * Order, return and request changes are saved in the browser; replies last until reload.
 */
// TODO: load the signed-in vendor's shop from the API. A vendor must only see and change their own data.
export default function VendorProvider({ children }) {
  const [orders, setOrders] = useState(loadOrders)
  const [requests, setRequests] = useState(loadRequests)
  const [chats, setChats] = useState(SAMPLE_CUSTOMER_CHATS)
  const [products, setProducts] = useState(loadProducts)
  const [profile, setProfile] = useState(loadProfile)
  const [showrooms, setShowrooms] = useState(loadShowrooms)
  const [cards, setCards] = useState(loadCards)
  useEffect(() => { writeList(CARDS_KEY, cards) }, [cards])

  useEffect(() => { writeList(ORDERS_KEY, orders) }, [orders])
  useEffect(() => { writeList(REQUESTS_KEY, requests) }, [requests])

  const updateOrder = (id, change) =>
    setOrders((current) => current.map((item) => (item.id === id ? change(item) : item)))

  const updateReturn = (id, from, change) =>
    updateOrder(id, (item) => (item.return?.status === from ? { ...item, return: { ...item.return, ...change } } : item))

  // Products are saved before the change shows, so a full storage (photos are large) can be reported.
  const commitProducts = (next) => {
    if (!writeList(PRODUCTS_KEY, next)) return false
    setProducts(next)
    return true
  }

  // The profile and showrooms hold photos, so a full storage is reported like for products.
  const commitProfile = (next) => {
    try {
      localStorage.setItem(PROFILE_KEY, JSON.stringify(next))
    } catch {
      return false
    }
    setProfile(next)
    return true
  }
  const commitShowrooms = (next) => {
    if (!writeList(SHOWROOMS_KEY, next)) return false
    setShowrooms(next)
    return true
  }

  const updateRequest = (id, change) =>
    setRequests((current) =>
      current.map((item) => (item.id === id && item.status === 'pending' ? { ...item, ...change } : item)),
    )

  const value = {
    vendor: getVendor(PREVIEW_VENDOR),
    products: products.toSorted(byNewest('createdAt')),
    getProduct: (id) => products.find((item) => item.id === id),
    /** Returns the new product's id, or null when it could not be saved. */
    addProduct: (data) => {
      const id = `vp-${Date.now().toString(36)}`
      const saved = commitProducts([...products, { ...data, id, hidden: data.hidden ?? false, rating: 0, reviews: 0, createdAt: Date.now() }])
      return saved ? id : null
    },
    /** Returns false when the change could not be saved. */
    updateProduct: (id, data) => commitProducts(products.map((item) => (item.id === id ? { ...item, ...data, id } : item))),
    setProductHidden: (id, hidden) => commitProducts(products.map((item) => (item.id === id ? { ...item, hidden } : item))),
    deleteProduct: (id) => commitProducts(products.filter((item) => item.id !== id)),
    orders: orders.toSorted(byNewest('placedAt')),
    returns: orders.filter((item) => item.return).toSorted((a, b) => b.return.requestedAt - a.return.requestedAt),
    getOrder: (id) => orders.find((item) => item.id === id),
    /** Moves an order to a step the vendor is allowed to set. Anything else is ignored. */
    setOrderStatus: (id, status) =>
      updateOrder(id, (item) => (nextSteps(item).includes(status) ? { ...item, status } : item)),
    acceptReturn: (id) => updateReturn(id, 'requested', { status: 'accepted' }),
    declineReturn: (id, declineReason) => updateReturn(id, 'requested', { status: 'declined', declineReason }),
    receiveReturn: (id) => updateReturn(id, 'accepted', { status: 'returned', receivedAt: Date.now() }),
    reportReturn: (id, report) =>
      updateOrder(id, (item) => (item.return ? { ...item, return: { ...item.return, report: { ...report, sentAt: Date.now() } } } : item)),
    requests: requests.toSorted(byNewest('requestedAt')),
    getRequest: (id) => requests.find((item) => item.id === id),
    acceptRequest: (id, price) => updateRequest(id, { status: 'accepted', price }),
    declineRequest: (id, declineReason) => updateRequest(id, { status: 'declined', declineReason }),
    profile,
    /** Returns false when the change could not be saved. */
    updateProfile: (changes) => commitProfile({ ...profile, ...changes }),
    showrooms,
    getShowroom: (id) => showrooms.find((item) => item.id === id),
    /** Returns the new showroom's id, or null when it could not be saved. */
    addShowroom: (data) => {
      const id = `sr-${Date.now().toString(36)}`
      return commitShowrooms([...showrooms, { ...data, id }]) ? id : null
    },
    updateShowroom: (id, changes) => commitShowrooms(showrooms.map((item) => (item.id === id ? { ...item, ...changes, id } : item))),
    removeShowroom: (id) => commitShowrooms(showrooms.filter((item) => item.id !== id)),
    chats,
    /** Opens a conversation with a customer, starting an empty one if there is none yet. */
    startChat: (customer) =>
      setChats((current) =>
        current.some((chat) => chat.id === customer.id)
          ? current
          : [...current, { id: customer.id, customer: customer.name, messages: [] }],
      ),
    sendReply: (chatId, text) =>
      setChats((current) =>
        current.map((chat) =>
          chat.id === chatId
            ? { ...chat, messages: [...chat.messages, { id: crypto.randomUUID(), mine: true, local: true, text, sentAt: Date.now() }] }
            : chat,
        ),
      ),
  }

  const accountArea = {
    vendor: true,
    paths: VENDOR_PATHS,
    cards,
    addCard: ({ brand, last4, expMonth, expYear, country }) =>
      setCards((current) => [...current, { id: crypto.randomUUID(), brand, last4, expMonth, expYear, country }]),
    removeCard: (id) => setCards((current) => current.filter((card) => card.id !== id)),
    wallet: vendorWallet(orders),
  }

  return (
    <VendorContext value={value}>
      <AccountAreaContext value={accountArea}>{children}</AccountAreaContext>
    </VendorContext>
  )
}
