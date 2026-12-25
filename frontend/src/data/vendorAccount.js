import { defaultHours } from '../components/vendor-signup/hours'
import { roundToCents } from '../utils/pricing'
import { SHOWROOMS } from './showrooms'
import { getVendor } from './vendors'
import { orderTotal } from './vendorPortal'

// The sample shop's owner profile, showrooms and wallet, used until sign in and payments
// are connected. Contact details here are made up.

export const BIO_MAX = 500
export const SHOWROOM_NAME_MAX = 80

export const sampleVendorProfile = (vendorSlug) => {
  const vendor = getVendor(vendorSlug)
  return {
    username: 'danielreed',
    name: vendor.owner,
    email: 'daniel.reed@example.com',
    workEmail: 'hello@northlane.example.com',
    phone: '+880 1711 204 518',
    address: 'House 12, Road 7, Gulshan 1, Dhaka',
    contactBy: 'email',
    bio: vendor.bio,
    // null shows the shop's sample portrait.
    avatar: null,
  }
}

// Images from the catalogue are kept as references, because built asset URLs change.
const CATALOG_PREFIX = 'catalog:'
export const showroomImage = (image) =>
  image?.startsWith(CATALOG_PREFIX)
    ? SHOWROOMS.find(({ slug }) => slug === image.slice(CATALOG_PREFIX.length))?.image
    : image

export const sampleVendorShowrooms = (vendorSlug) =>
  SHOWROOMS.filter(({ vendor }) => vendor.slug === vendorSlug).map((showroom) => ({
    id: showroom.slug,
    name: showroom.name,
    categories: vendorSlug === 'northlane-cobblers' ? ['shoes', 'men'] : [],
    address: showroom.location,
    image: `${CATALOG_PREFIX}${showroom.slug}`,
    logo: null,
    hours: defaultHours(),
  }))

/**
 * The shop's wallet, worked out from its orders: each delivered order adds its total and each
 * item returned for a refund takes it off again.
 * TODO: read the balance and history from the payouts API. Never trust amounts from the browser.
 */
export const vendorWallet = (orders) => {
  const history = orders.flatMap((order) => {
    if (order.status !== 'completed') return []
    const total = orderTotal(order)
    const entries = [{ id: `sale-${order.id}`, label: `Order ${order.orderNumber} from ${order.customer.name}`, amount: total, date: order.placedAt }]
    if (order.return?.status === 'returned') {
      entries.push({ id: `refund-${order.id}`, label: `Refund for ${order.orderNumber}`, amount: -total, date: order.return.receivedAt ?? order.return.requestedAt })
    }
    return entries
  })
  return {
    balance: roundToCents(history.reduce((sum, entry) => sum + entry.amount, 0)),
    history: history.toSorted((a, b) => b.date - a.date),
  }
}
