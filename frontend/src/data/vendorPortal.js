import { getSalePrice, roundToCents } from '../utils/pricing'

// Sample shop data for the vendor area, used until vendor sign in and the API are connected.
// The preview shows the shop of one existing vendor, so products match the catalogue.
export const PREVIEW_VENDOR = 'northlane-cobblers'

const minutesAgo = (minutes) => Date.now() - minutes * 60_000
const HOUR = 60
const DAY = 24 * HOUR

/** Order steps in the order they happen. A vendor can only move an order forward. */
export const VENDOR_ORDER_STEPS = ['placed', 'ready', 'picked', 'completed']

export const SAMPLE_VENDOR_ORDERS = [
  { id: 'vo-1', orderNumber: 'CRT-20518', customer: 'Tom Anderson', items: [{ slug: 'leather-jacket', size: 'L', quantity: 1, price: 120, discount: 10 }], method: 'delivery', status: 'placed', placedAt: minutesAgo(35) },
  { id: 'vo-2', orderNumber: 'CRT-20511', customer: 'Ayesha Karim', items: [{ slug: 'derby-shoes', size: 'US 9', quantity: 1, price: 75, discount: 20 }], method: 'pickup', status: 'placed', placedAt: minutesAgo(3 * HOUR) },
  { id: 'vo-3', orderNumber: 'CRT-20497', customer: 'Lucas Martin', items: [{ slug: 'denim-jacket', size: 'M', quantity: 2, price: 58, discount: 0 }], method: 'delivery', status: 'ready', placedAt: minutesAgo(DAY) },
  { id: 'vo-4', orderNumber: 'CRT-20488', customer: 'Nadia Rahman', items: [{ slug: 'floral-heels', size: 'US 7', quantity: 1, price: 62, discount: 10 }], method: 'delivery', status: 'picked', placedAt: minutesAgo(2 * DAY) },
  { id: 'vo-5', orderNumber: 'CRT-20460', customer: 'Priya Nair', items: [{ slug: 'leather-jacket', size: 'M', quantity: 1, price: 120, discount: 10 }], method: 'pickup', status: 'completed', placedAt: minutesAgo(4 * DAY) },
  { id: 'vo-6', orderNumber: 'CRT-20431', customer: 'Omar Haque', items: [{ slug: 'derby-shoes', size: 'US 10', quantity: 1, price: 75, discount: 20 }, { slug: 'denim-jacket', size: 'L', quantity: 1, price: 58, discount: 0 }], method: 'delivery', status: 'completed', placedAt: minutesAgo(6 * DAY) },
]

export const SAMPLE_CUSTOMER_CHATS = [
  {
    id: 'tom-anderson',
    customer: 'Tom Anderson',
    messages: [
      { id: 't1', mine: false, text: 'Hi! Does the biker jacket run true to size? I am usually a large.', sentAt: minutesAgo(50) },
      { id: 't2', mine: true, text: 'Yes, it fits true to size. If you like room for a hoodie underneath, go one size up.', sentAt: minutesAgo(44) },
      { id: 't3', mine: false, text: 'Great, I just ordered a large. Thanks for reaching back so fast.', sentAt: minutesAgo(36) },
    ],
  },
  {
    id: 'ayesha-karim',
    customer: 'Ayesha Karim',
    messages: [
      { id: 'a1', mine: false, text: 'Can I collect my derby shoes this evening?', sentAt: minutesAgo(3 * HOUR) },
      { id: 'a2', mine: true, text: 'Of course. We are open until 8 PM. Bring your order OTP.', sentAt: minutesAgo(2.5 * HOUR) },
    ],
  },
  {
    id: 'lucas-martin',
    customer: 'Lucas Martin',
    messages: [
      { id: 'l1', mine: false, text: 'Could you add a name patch inside the denim jacket?', sentAt: minutesAgo(DAY + 2 * HOUR) },
      { id: 'l2', mine: true, text: 'Yes, embroidery is $8 extra. Send me the name and I will add it before shipping.', sentAt: minutesAgo(DAY + HOUR) },
      { id: 'l3', mine: false, text: 'Lucas M. please. Thank you!', sentAt: minutesAgo(DAY) },
    ],
  },
  {
    id: 'nadia-rahman',
    customer: 'Nadia Rahman',
    messages: [{ id: 'n1', mine: false, text: 'Do the floral heels come in a wider fit?', sentAt: minutesAgo(3 * DAY) }],
  },
]

/** What the customer pays for an order, at the prices kept with each line. */
export const orderTotal = (order) =>
  roundToCents(order.items.reduce((sum, item) => sum + getSalePrice(item) * item.quantity, 0))
