import { getSalePrice, roundToCents } from '../utils/pricing'

// Sales figures worked out from the vendor's orders. An order counts as a sale when it is
// placed; items that came back on a return (refunded) are taken off again.
// TODO: read these from the analytics API once orders are stored on the server.

export const PERIODS = [
  ['30', 'Last 30 days'],
  ['7', 'Last 7 days'],
]

export const periodLabel = (period) => PERIODS.find(([value]) => value === period)?.[1] ?? 'All time'

export const validPeriod = (value) => (PERIODS.some(([period]) => period === value) ? value : '')

const DAY = 86_400_000

export const ordersInPeriod = (orders, period) => {
  if (!period) return orders
  const since = Date.now() - Number(period) * DAY
  return orders.filter((order) => order.placedAt >= since)
}

const isRefunded = (order) => order.return?.status === 'returned'

const emptyStats = () => ({ units: 0, revenue: 0, orders: 0, returned: 0, bySize: {}, sales: [] })

/** Sales of one product in the given orders. */
export const productSales = (orders, productId) => {
  const stats = emptyStats()
  for (const order of orders) {
    const lines = order.items.filter((item) => item.slug === productId)
    if (lines.length === 0) continue
    stats.orders += 1
    for (const line of lines) {
      if (isRefunded(order)) {
        stats.returned += line.quantity
        continue
      }
      stats.units += line.quantity
      stats.revenue += getSalePrice(line) * line.quantity
      const size = line.size || 'One size'
      stats.bySize[size] = (stats.bySize[size] ?? 0) + line.quantity
      stats.sales.push({ order, line })
    }
  }
  stats.revenue = roundToCents(stats.revenue)
  stats.sales.sort((a, b) => b.order.placedAt - a.order.placedAt)
  return stats
}

/** Every product with its sales, best sellers first (units, then order value). */
export const rankProducts = (orders, products) =>
  products
    .map((product) => ({ product, stats: productSales(orders, product.id) }))
    .toSorted((a, b) => b.stats.units - a.stats.units || b.stats.revenue - a.stats.revenue)

export const totals = (ranked) =>
  ranked.reduce(
    (sum, { stats }) => ({
      units: sum.units + stats.units,
      revenue: roundToCents(sum.revenue + stats.revenue),
      returned: sum.returned + stats.returned,
    }),
    { units: 0, revenue: 0, returned: 0 },
  )
