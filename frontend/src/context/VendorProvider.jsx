import { useEffect, useState } from 'react'
import { getByVendor } from '../data/products'
import { getVendor } from '../data/vendors'
import {
  nextSteps,
  ORDER_STEPS,
  PREVIEW_VENDOR,
  SAMPLE_CUSTOM_REQUESTS,
  SAMPLE_CUSTOMER_CHATS,
  SAMPLE_VENDOR_ORDERS,
} from '../data/vendorPortal'
import { readList, writeList } from '../utils/storage'
import { VendorContext } from './vendorContext'

const ORDERS_KEY = 'cartora:vendor-orders'
const REQUESTS_KEY = 'cartora:vendor-requests'

// Saved lists from an older shape are dropped, and the samples load instead.
const loadOrders = () => {
  const saved = readList(ORDERS_KEY).filter((order) => order?.customer?.name && ORDER_STEPS.includes(order.status))
  return saved.length > 0 ? saved : SAMPLE_VENDOR_ORDERS
}

const loadRequests = () => {
  const saved = readList(REQUESTS_KEY).filter((request) => request?.customer?.name && request.status)
  return saved.length > 0 ? saved : SAMPLE_CUSTOM_REQUESTS
}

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

  useEffect(() => writeList(ORDERS_KEY, orders), [orders])
  useEffect(() => writeList(REQUESTS_KEY, requests), [requests])

  const updateOrder = (id, change) =>
    setOrders((current) => current.map((item) => (item.id === id ? change(item) : item)))

  const updateReturn = (id, from, change) =>
    updateOrder(id, (item) => (item.return?.status === from ? { ...item, return: { ...item.return, ...change } } : item))

  const updateRequest = (id, change) =>
    setRequests((current) =>
      current.map((item) => (item.id === id && item.status === 'pending' ? { ...item, ...change } : item)),
    )

  const value = {
    vendor: getVendor(PREVIEW_VENDOR),
    products: getByVendor(PREVIEW_VENDOR),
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

  return <VendorContext value={value}>{children}</VendorContext>
}
