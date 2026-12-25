// Order, return and delivery states, with sample records used until the orders API is connected.
export const ORDER_STATUSES = {
  placed: { label: 'Placed', style: 'bg-white/10 text-white/80' },
  ready: { label: 'Ready for Pickup', style: 'bg-brand/25 text-[#c99bff]' },
  picked: { label: 'Picked Up', style: 'bg-brand-blue/20 text-[#9cc3ff]' },
  completed: { label: 'Completed', style: 'bg-emerald-400/15 text-emerald-300' },
}

export const RETURN_STATUSES = {
  requested: { label: 'Return Requested', style: 'bg-amber-400/15 text-amber-300' },
  accepted: { label: 'Return Accepted', style: 'bg-brand-blue/20 text-[#9cc3ff]' },
  pickedUp: { label: 'Return Picked Up', style: 'bg-brand/25 text-[#c99bff]' },
  returned: { label: 'Returned', style: 'bg-emerald-400/15 text-emerald-300' },
  declined: { label: 'Return Declined', style: 'bg-danger/20 text-[#ff7d9d]' },
}

export const DELIVERY_STATUSES = {
  pending: { label: 'Pending', style: 'bg-amber-400/15 text-amber-300' },
  accepted: { label: 'Accepted', style: 'bg-brand-blue/20 text-[#9cc3ff]' },
  picked: { label: 'Picked Up', style: 'bg-brand/25 text-[#c99bff]' },
  completed: { label: 'Completed', style: 'bg-emerald-400/15 text-emerald-300' },
}

/** Days after delivery during which a return can be requested. Matches the return policy. */
export const RETURN_DAYS = 3

/** Categories the return policy does not accept. */
export const NON_RETURNABLE = ['jewelry', 'beauty']

export const WEIGHT_UNITS = ['mg', 'g', 'kg', 'lb', 'oz']

export const DELIVERY_CATEGORIES = ['Clothes', 'Shoes', 'Accessories', 'Documents', 'Gifts', 'Other']

const daysAgo = (days) => Date.now() - days * 24 * 60 * 60_000

// Each item of an order is tracked on its own, because every vendor ships separately.
export const SAMPLE_ORDERS = [
  { id: 'sample-o1', orderNumber: 'CRT-10421', slug: 'shirt-dress', size: 'M', quantity: 1, price: 48, discount: 0, method: 'delivery', status: 'completed', otp: '5R7T8956', placedAt: daysAgo(4), deliveredAt: daysAgo(1), sample: true },
  { id: 'sample-o2', orderNumber: 'CRT-10418', slug: 'bomber-jacket', size: 'L', quantity: 1, price: 28, discount: 10, method: 'pickup', status: 'ready', otp: '8K2M4471', placedAt: daysAgo(2), sample: true },
  { id: 'sample-o3', orderNumber: 'CRT-10415', slug: 'pearl-necklace', size: null, quantity: 1, price: 64, discount: 0, method: 'delivery', status: 'picked', otp: '3D9Q1205', placedAt: daysAgo(3), sample: true },
  { id: 'sample-o4', orderNumber: 'CRT-10392', slug: 'denim-blouse', size: 'S', quantity: 1, price: 32, discount: 0, method: 'delivery', status: 'completed', otp: '7H5W3318', placedAt: daysAgo(16), deliveredAt: daysAgo(12), sample: true, return: { status: 'returned', reason: 'The fit was too small.' } },
  { id: 'sample-o5', orderNumber: 'CRT-10380', slug: 'floral-dress', size: 'M', quantity: 1, price: 42, discount: 15, method: 'delivery', status: 'completed', otp: '1P6R8842', placedAt: daysAgo(20), deliveredAt: daysAgo(17), sample: true, return: { status: 'declined', reason: 'The color is different from the photo.', declineReason: 'The return was requested after the 3-day return period ended.' } },
  { id: 'sample-o6', orderNumber: 'CRT-10377', slug: 'white-tee', size: 'L', quantity: 2, price: 14, discount: 0, method: 'delivery', status: 'completed', otp: '9B3N5560', placedAt: daysAgo(9), deliveredAt: daysAgo(7), sample: true, return: { status: 'accepted', reason: 'I received the wrong size.' } },
]

export const SAMPLE_DELIVERIES = [
  { id: 'sample-d1', recipient: 'Racheal Ahmed', location: 'Downtown, Dhaka', category: 'Clothes', items: 1, total: 20, status: 'completed', otp: '4F8T2291', image: null, sample: true },
  { id: 'sample-d2', recipient: 'Tanvir Hasan', location: 'Uttara, Dhaka', category: 'Gifts', items: 2, total: 25, status: 'accepted', otp: '6Z1C7734', image: null, sample: true },
  { id: 'sample-d3', recipient: 'Mim Chowdhury', location: 'Agrabad, Chattogram', category: 'Shoes', items: 1, total: 20, status: 'picked', otp: '2L7V9018', image: null, sample: true },
]
