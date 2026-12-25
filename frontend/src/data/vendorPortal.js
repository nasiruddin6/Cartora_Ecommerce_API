import { getSalePrice, roundToCents } from '../utils/pricing'

// Sample shop data for the vendor area, used until vendor sign in and the API are connected.
// The preview shows the shop of one existing vendor, so products match the catalogue.
export const PREVIEW_VENDOR = 'northlane-cobblers'

const minutesAgo = (minutes) => Date.now() - minutes * 60_000
const HOUR = 60
const DAY = 24 * HOUR

export const PAGE_SIZE = 10

/** Order steps in the order they happen. */
export const ORDER_STEPS = ['placed', 'processing', 'ready', 'driverAccepted', 'picked', 'completed']

const ORDER_STATUS_INFO = {
  placed: { label: 'Order Placed', style: 'bg-amber-400/15 text-amber-300' },
  processing: { label: 'Processing', style: 'bg-indigo-400/20 text-indigo-200' },
  ready: { label: 'Ready for Pickup', style: 'bg-fuchsia-500/20 text-fuchsia-300' },
  driverAccepted: { label: 'Driver Accepted', style: 'bg-violet-400/20 text-violet-200' },
  picked: { label: 'Picked Up', style: 'bg-brand-blue/20 text-[#9cc3ff]' },
  completed: { label: 'Delivered', style: 'bg-emerald-400/15 text-emerald-300' },
}

/** Label and colors of an order's status. A pickup order ends as "Collected". */
export const orderStatus = (order) =>
  order.status === 'completed' && order.method === 'pickup'
    ? { ...ORDER_STATUS_INFO.completed, label: 'Collected' }
    : ORDER_STATUS_INFO[order.status]

/** Filter options for the order list. */
export const ORDER_FILTERS = ORDER_STEPS.map((step) => [step, ORDER_STATUS_INFO[step].label])

/**
 * Steps the vendor may move an order to. The vendor prepares the order; after that
 * the driver moves a delivery forward, and a pickup ends when the customer collects it.
 */
export const nextSteps = (order) => {
  if (order.status === 'placed') return ['processing', 'ready']
  if (order.status === 'processing') return ['ready']
  if (order.status === 'ready' && order.method === 'pickup') return ['completed']
  return []
}

export const RETURN_STATUSES = {
  requested: { label: 'Pending', style: 'bg-white/10 text-violet-200' },
  accepted: { label: 'Return Accepted', style: 'bg-amber-400/15 text-amber-300' },
  declined: { label: 'Return Declined', style: 'bg-danger/20 text-[#ff7d9d]' },
  returned: { label: 'Returned', style: 'bg-emerald-400/15 text-emerald-300' },
}

export const REQUEST_STATUSES = {
  pending: { label: 'Pending', style: 'bg-white/10 text-violet-200' },
  accepted: { label: 'Accepted', style: 'bg-emerald-400/15 text-emerald-300' },
  declined: { label: 'Declined', style: 'bg-danger/20 text-[#ff7d9d]' },
}

/** What the customer pays for an order, at the prices kept with each line. */
export const orderTotal = (order) =>
  roundToCents(order.items.reduce((sum, item) => sum + getSalePrice(item) * item.quantity, 0))

const CUSTOMERS = {
  tom: { id: 'tom-anderson', name: 'Tom Anderson', email: 'tom.anderson@example.com', phone: '+1 202 555 0143', country: 'United States', state: 'Washington DC', zip: '20033', street: '4140 Park Ave' },
  ayesha: { id: 'ayesha-karim', name: 'Ayesha Karim', email: 'ayesha.karim@example.com', phone: '+880 1712 345678', country: 'Bangladesh', state: 'Dhaka', zip: '1212', street: 'House 12, Road 5, Gulshan' },
  lucas: { id: 'lucas-martin', name: 'Lucas Martin', email: 'lucas.martin@example.com', phone: '+1 512 555 0178', country: 'United States', state: 'Texas', zip: '73301', street: '88 Lamar Blvd, Austin' },
  nadia: { id: 'nadia-rahman', name: 'Nadia Rahman', email: 'nadia.rahman@example.com', phone: '+880 1811 223344', country: 'Bangladesh', state: 'Chattogram', zip: '4000', street: '21 Agrabad C/A' },
  priya: { id: 'priya-nair', name: 'Priya Nair', email: 'priya.nair@example.com', phone: '+1 415 555 0112', country: 'United States', state: 'California', zip: '94103', street: '500 Market St, San Francisco' },
  omar: { id: 'omar-haque', name: 'Omar Haque', email: 'omar.haque@example.com', phone: '+880 1911 556677', country: 'Bangladesh', state: 'Sylhet', zip: '3100', street: '7 Zindabazar' },
}

const LINE = {
  biker: (size, quantity = 1) => ({ slug: 'leather-jacket', size, quantity, price: 120, discount: 10 }),
  derby: (size, quantity = 1) => ({ slug: 'derby-shoes', size, quantity, price: 75, discount: 20 }),
  denim: (size, quantity = 1) => ({ slug: 'denim-jacket', size, quantity, price: 58, discount: 0 }),
  heels: (size, quantity = 1) => ({ slug: 'floral-heels', size, quantity, price: 62, discount: 10 }),
}

const order = (number, customer, items, method, status, ageMinutes, extra = {}) => ({
  id: `vo-${number}`,
  orderNumber: `CRT-${number}`,
  customer: CUSTOMERS[customer],
  items,
  method,
  payment: method === 'pickup' ? 'Pay at pickup' : 'Card',
  status,
  placedAt: minutesAgo(ageMinutes),
  ...extra,
})

const RETURN = (status, reason, ageMinutes, extra = {}) => ({ return: { status, reason, requestedAt: minutesAgo(ageMinutes), ...extra } })

export const SAMPLE_VENDOR_ORDERS = [
  order(20518, 'tom', [LINE.biker('L')], 'delivery', 'placed', 35),
  order(20511, 'ayesha', [LINE.derby('US 9')], 'pickup', 'placed', 3 * HOUR),
  order(20506, 'priya', [LINE.denim('S'), LINE.heels('US 7')], 'delivery', 'processing', 9 * HOUR),
  order(20497, 'lucas', [LINE.denim('M', 2)], 'delivery', 'ready', DAY),
  order(20493, 'omar', [LINE.derby('US 10')], 'pickup', 'ready', DAY + 5 * HOUR),
  order(20488, 'nadia', [LINE.heels('US 7')], 'delivery', 'driverAccepted', 2 * DAY),
  order(20476, 'tom', [LINE.denim('L')], 'delivery', 'picked', 2 * DAY + 6 * HOUR),
  order(20460, 'priya', [LINE.biker('M')], 'pickup', 'completed', 4 * DAY),
  order(20431, 'omar', [LINE.derby('US 10'), LINE.denim('L')], 'delivery', 'completed', 6 * DAY),
  order(20417, 'ayesha', [LINE.biker('S')], 'delivery', 'completed', 7 * DAY, RETURN('requested', 'The sleeves are longer than the size chart says.', 5 * HOUR, { images: [] })),
  order(20402, 'lucas', [LINE.derby('US 11')], 'delivery', 'completed', 8 * DAY, RETURN('accepted', 'I received US 11 but ordered US 10.', DAY)),
  order(20389, 'nadia', [LINE.heels('US 6')], 'delivery', 'completed', 10 * DAY, RETURN('returned', 'The heel strap rubs at the back.', 4 * DAY)),
  order(20371, 'tom', [LINE.denim('M')], 'delivery', 'completed', 14 * DAY, RETURN('declined', 'I changed my mind about the color.', 9 * DAY, { declineReason: 'The return was requested after the 3-day return period ended.' })),
  order(20355, 'priya', [LINE.denim('S')], 'delivery', 'completed', 16 * DAY),
  order(20340, 'omar', [LINE.biker('XL')], 'delivery', 'completed', 18 * DAY),
  order(20322, 'ayesha', [LINE.derby('US 8')], 'pickup', 'completed', 21 * DAY),
]

export const SAMPLE_CUSTOM_REQUESTS = [
  { id: 'cr-1', number: 'CR-3104', customer: CUSTOMERS.lucas, slug: 'denim-jacket', size: 'M', quantity: 1, detail: 'Indigo wash with a name patch inside: “Lucas M.”', notes: 'Slightly longer sleeves if possible.', status: 'pending', requestedAt: minutesAgo(2 * HOUR) },
  { id: 'cr-2', number: 'CR-3098', customer: CUSTOMERS.tom, slug: 'leather-jacket', size: 'L', quantity: 1, detail: 'Brown leather instead of black, silver zips.', notes: '', status: 'pending', requestedAt: minutesAgo(7 * HOUR) },
  { id: 'cr-3', number: 'CR-3090', customer: CUSTOMERS.nadia, slug: 'floral-heels', size: 'US 7', quantity: 2, detail: 'Wider fit with a lower 5 cm heel, same print.', notes: 'For a wedding on the 14th.', status: 'pending', requestedAt: minutesAgo(DAY) },
  { id: 'cr-4', number: 'CR-3071', customer: CUSTOMERS.omar, slug: 'derby-shoes', size: 'US 10', quantity: 1, detail: 'Oxblood leather with a rubber sole.', notes: '', status: 'accepted', price: 96, requestedAt: minutesAgo(3 * DAY) },
  { id: 'cr-5', number: 'CR-3055', customer: CUSTOMERS.priya, slug: 'denim-jacket', size: 'S', quantity: 1, detail: 'Cropped length with pearl buttons.', notes: '', status: 'declined', declineReason: 'We cannot source pearl buttons in time.', requestedAt: minutesAgo(5 * DAY) },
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
