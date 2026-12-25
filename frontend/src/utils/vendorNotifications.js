// Builds a shop's notifications from what the vendor area already knows: new orders,
// return and custom design requests, customer messages and stock levels.
// TODO: replace with the notifications API. Payment and account notices from Cartora
// (payouts, ID checks, product reviews by admins) can only come from the backend.
import { generatePath } from 'react-router'
import { getProduct } from '../data/products'
import { LOW_STOCK } from '../data/vendorProducts'
import { PATHS } from '../routes/paths'

const itemCount = (order) => {
  const count = order.items.reduce((sum, item) => sum + item.quantity, 0)
  return `${count} ${count === 1 ? 'item' : 'items'}`
}

const orderNotifications = (orders) =>
  orders.flatMap((order) => {
    const to = generatePath(PATHS.vendorOrder, { id: order.id })
    const list = []
    if (order.status === 'placed') {
      list.push({
        id: `order-new-${order.id}`,
        kind: 'order',
        title: `New order ${order.orderNumber}`,
        text: `${order.customer.name} ordered ${itemCount(order)}. Start processing it when you are ready.`,
        to,
        at: order.placedAt,
      })
    }
    if (order.return?.status === 'requested') {
      list.push({
        id: `return-${order.id}`,
        kind: 'return',
        title: `Return requested for ${order.orderNumber}`,
        text: `${order.customer.name}: “${order.return.reason}”`,
        to: generatePath(PATHS.vendorReturn, { id: order.id }),
        at: order.return.requestedAt,
      })
    }
    return list
  })

const requestNotifications = (requests) =>
  requests
    .filter((request) => request.status === 'pending')
    .map((request) => ({
      id: `request-${request.id}`,
      kind: 'design',
      title: `Custom design request ${request.number}`,
      text: `${request.customer.name} wants a custom ${getProduct(request.slug)?.name ?? 'product'}. Send a price or decline it.`,
      to: generatePath(PATHS.vendorRequest, { id: request.id }),
      at: request.requestedAt,
    }))

const messageNotifications = (chats) =>
  chats.flatMap((chat) => {
    const last = chat.messages.at(-1)
    if (!last || last.mine) return []
    return [{
      id: `message-${chat.id}-${last.id}`,
      kind: 'message',
      title: `New message from ${chat.customer}`,
      text: last.text,
      to: generatePath(PATHS.vendorConversation, { id: chat.id }),
      at: last.sentAt,
    }]
  })

// The stock level is part of the id, so a new drop shows up as unread again.
const stockNotifications = (products) =>
  products.flatMap((product) => {
    const to = generatePath(PATHS.vendorProduct, { id: product.id })
    if (product.stock === 0) {
      return [{ id: `stock-out-${product.id}`, kind: 'stock', title: `${product.name} is out of stock`, text: 'Shoppers cannot order it until you add stock.', to }]
    }
    if (product.stock <= LOW_STOCK) {
      return [{ id: `stock-low-${product.id}-${product.stock}`, kind: 'stock', title: `Only ${product.stock} left of ${product.name}`, text: 'Add stock soon to keep it on sale.', to }]
    }
    return []
  })

/** Newest first. Stock alerts have no time and come last. */
export const buildVendorNotifications = ({ orders, requests, products, chats }) =>
  [
    ...orderNotifications(orders),
    ...requestNotifications(requests),
    ...messageNotifications(chats),
    ...stockNotifications(products),
  ].toSorted((a, b) => (b.at ?? 0) - (a.at ?? 0))
