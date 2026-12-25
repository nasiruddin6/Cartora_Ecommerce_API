import { useEffect, useState } from 'react'
import { SAMPLE_DELIVERIES, SAMPLE_ORDERS } from '../data/orders'
import { getProduct } from '../data/products'
import { readList, writeList } from '../utils/storage'
import { OrdersContext } from './ordersContext'

const ORDERS_KEY = 'cartora:orders'
const DELIVERIES_KEY = 'cartora:deliveries'

const loadOrders = () => {
  const saved = readList(ORDERS_KEY).filter((line) => line?.id && getProduct(line.slug))
  return saved.length > 0 ? saved : SAMPLE_ORDERS
}

const loadDeliveries = () => {
  const saved = readList(DELIVERIES_KEY).filter((delivery) => delivery?.id)
  return saved.length > 0 ? saved : SAMPLE_DELIVERIES
}

const newOrderNumber = () => `CRT-${String(Date.now()).slice(-6)}`

/**
 * Orders placed on this device, with samples for the states the backend will set later.
 * Only the backend may change an order's status. The browser can only add requests.
 */
// TODO: load orders, returns and deliveries from the API once the backend is ready.
export default function OrdersProvider({ children }) {
  const [orders, setOrders] = useState(loadOrders)
  const [deliveries, setDeliveries] = useState(loadDeliveries)

  useEffect(() => { writeList(ORDERS_KEY, orders) }, [orders])
  useEffect(() => { writeList(DELIVERIES_KEY, deliveries) }, [deliveries])

  const updateOrder = (id, change) =>
    setOrders((current) => current.map((line) => (line.id === id ? change(line) : line)))

  const value = {
    orders,
    getOrder: (id) => orders.find((line) => line.id === id),
    /** Saves a placed order, one line per item. Returns its order number. */
    addOrder: ({ items, method }) => {
      const orderNumber = newOrderNumber()
      const placedAt = Date.now()
      setOrders((current) => [
        ...items.map(({ slug, size, quantity, price, discount }) => ({
          id: crypto.randomUUID(),
          orderNumber,
          slug,
          size,
          quantity,
          price,
          discount,
          method,
          status: 'placed',
          otp: null,
          placedAt,
        })),
        ...current,
      ])
      return orderNumber
    },
    requestReturn: (id, request) =>
      updateOrder(id, (line) => ({ ...line, return: { ...request, status: 'requested', requestedAt: Date.now() } })),
    confirmReturnPickup: (id) =>
      updateOrder(id, (line) => ({ ...line, return: { ...line.return, status: 'pickedUp' } })),
    saveReview: (id, review) => updateOrder(id, (line) => ({ ...line, review })),
    deliveries,
    addDelivery: (delivery) =>
      setDeliveries((current) => [
        { ...delivery, id: crypto.randomUUID(), status: 'pending', otp: null, createdAt: Date.now() },
        ...current,
      ]),
  }

  return <OrdersContext value={value}>{children}</OrdersContext>
}
