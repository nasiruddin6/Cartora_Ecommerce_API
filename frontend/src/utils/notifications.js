// Builds the shopper's notifications from what the app already knows:
// orders, returns, design requests and event invitations.
// TODO: replace with the notifications API once the backend sends them.
import { generatePath } from 'react-router'
import { getProduct } from '../data/products'
import { PATHS } from '../routes/paths'

const productName = (slug) => getProduct(slug)?.name ?? 'Your item'

function orderNotifications(orders) {
  const list = []
  const seenOrders = new Set()

  for (const line of orders) {
    const name = productName(line.slug)
    const details = generatePath(PATHS.orderDetails, { id: line.id })

    if (!line.sample && !seenOrders.has(line.orderNumber)) {
      seenOrders.add(line.orderNumber)
      list.push({
        id: `order-${line.orderNumber}`,
        kind: 'order',
        title: `Order ${line.orderNumber} placed`,
        text: 'The vendor will confirm it soon. No payment was taken: payments are not connected yet.',
        to: PATHS.dashboard,
        at: line.placedAt,
      })
    }

    if (line.status === 'ready') {
      list.push({ id: `ready-${line.id}`, kind: 'order', title: `${name} is ready for pick up`, text: 'Show your OTP at the store to collect it.', to: details, at: line.placedAt })
    } else if (line.status === 'picked') {
      list.push({ id: `picked-${line.id}`, kind: 'order', title: `${name} is on the way`, text: 'The driver has picked up your order.', to: details, at: line.placedAt })
    } else if (line.status === 'completed' && !line.return) {
      list.push({ id: `done-${line.id}`, kind: 'order', title: `${name} was delivered`, text: line.review ? 'Thanks for your review.' : 'Tell others what you think: leave a review.', to: details, at: line.deliveredAt })
    }

    const { return: returned } = line
    if (!returned) continue
    const returnAt = returned.requestedAt ?? line.deliveredAt
    const RETURN_TEXT = {
      requested: ['Return requested', `The vendor will review your return for ${name}.`],
      accepted: ['Your return request was accepted', 'Hand the item to the driver, then confirm the pick up.'],
      pickedUp: ['Return picked up', `The vendor will confirm once ${name} arrives.`],
      returned: ['Return completed', `The vendor received ${name}.`],
      declined: ['Your return request was declined', 'See the reason, or report it to Cartora.'],
    }
    const [title, text] = RETURN_TEXT[returned.status] ?? []
    if (title) list.push({ id: `return-${returned.status}-${line.id}`, kind: 'return', title, text, to: details, at: returnAt })
  }
  return list
}

function designNotifications(designRequests) {
  return designRequests.flatMap((request) => {
    const name = productName(request.slug)
    if (request.status === 'approved') {
      return [{ id: `design-approved-${request.id}`, kind: 'design', title: 'Your custom design was approved', text: `The vendor sent a price for ${name}. You can order it now.`, to: PATHS.customDesigns }]
    }
    if (request.status === 'cancelled') {
      return [{ id: `design-cancelled-${request.id}`, kind: 'design', title: 'Your custom design request was cancelled', text: `The vendor could not make ${name}. Message them to talk it over.`, to: PATHS.customDesigns }]
    }
    return []
  })
}

function eventNotifications(events) {
  return events
    .filter((event) => event.role === 'guest')
    .map((event) => ({
      id: `invite-${event.id}`,
      kind: 'event',
      title: `${event.host} invited you to ${event.title}`,
      text: event.purchaseBy === 'creator' ? 'Send your size so the host can order for you.' : 'Pick your outfit and order it yourself.',
      to: generatePath(PATHS.eventDesigns, { id: event.id }),
    }))
}

/** Newest first. Notifications without a time (design requests, invitations) come last. */
export const buildNotifications = ({ orders, designRequests, events }) =>
  [...orderNotifications(orders), ...designNotifications(designRequests), ...eventNotifications(events)].toSorted(
    (a, b) => (b.at ?? 0) - (a.at ?? 0),
  )
