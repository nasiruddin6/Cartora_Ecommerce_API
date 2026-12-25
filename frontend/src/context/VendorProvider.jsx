import { useEffect, useState } from 'react'
import { getByVendor } from '../data/products'
import { getVendor } from '../data/vendors'
import { PREVIEW_VENDOR, SAMPLE_CUSTOMER_CHATS, SAMPLE_VENDOR_ORDERS, VENDOR_ORDER_STEPS } from '../data/vendorPortal'
import { readList, writeList } from '../utils/storage'
import { VendorContext } from './vendorContext'

const ORDERS_KEY = 'cartora:vendor-orders'

const loadOrders = () => {
  const saved = readList(ORDERS_KEY).filter((order) => order?.id && VENDOR_ORDER_STEPS.includes(order.status))
  return saved.length > 0 ? saved : SAMPLE_VENDOR_ORDERS
}

/**
 * The vendor area of one shop. Until sign in is connected it previews a sample shop.
 * Order status changes are saved in the browser; replies last until the page reloads.
 */
// TODO: load the signed-in vendor's shop from the API. A vendor must only see and change their own data.
export default function VendorProvider({ children }) {
  const [orders, setOrders] = useState(loadOrders)
  const [chats, setChats] = useState(SAMPLE_CUSTOMER_CHATS)

  useEffect(() => writeList(ORDERS_KEY, orders), [orders])

  const value = {
    vendor: getVendor(PREVIEW_VENDOR),
    products: getByVendor(PREVIEW_VENDOR),
    orders: orders.toSorted((a, b) => b.placedAt - a.placedAt),
    getOrder: (id) => orders.find((order) => order.id === id),
    /** Moves an order to a later step. Earlier steps are ignored. */
    setOrderStatus: (id, status) =>
      setOrders((current) =>
        current.map((order) =>
          order.id === id && VENDOR_ORDER_STEPS.indexOf(status) > VENDOR_ORDER_STEPS.indexOf(order.status)
            ? { ...order, status }
            : order,
        ),
      ),
    chats,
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
