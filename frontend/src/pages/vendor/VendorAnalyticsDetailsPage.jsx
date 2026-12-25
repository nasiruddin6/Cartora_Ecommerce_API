import { Palette, PenLine, Shapes } from 'lucide-react'
import { generatePath, Link, useParams } from 'react-router'
import DetailsHeader from '../../components/vendor-portal/DetailsHeader'
import PeriodSelect from '../../components/vendor-portal/PeriodSelect'
import { actionButton, vendorCard } from '../../components/vendor-portal/styles'
import { td, th } from '../../components/vendor-portal/table'
import VendorNotFound from '../../components/vendor-portal/VendorNotFound'
import { useVendor } from '../../context/vendorContext'
import { ordersInPeriod, periodLabel, productSales, validPeriod } from '../../data/vendorAnalytics'
import { categoryLabel, imageSrc, vendorSalePrice } from '../../data/vendorProducts'
import useListParams from '../../hooks/useListParams'
import { PATHS } from '../../routes/paths'
import { formatDateTime } from '../../utils/dates'
import { formatPrice, getSalePrice } from '../../utils/pricing'

const RECENT_SALES = 8

function Figure({ label, value }) {
  return (
    <div className="rounded-lg border border-white/15 bg-white/5 px-4 py-3">
      <dt className="text-xs text-white/60">{label}</dt>
      <dd className="mt-1 text-lg font-semibold">{value}</dd>
    </div>
  )
}

/** Sales by size as bars, in the order of the product's size chart. */
function SizeBars({ bySize, sizes }) {
  const order = [...sizes, ...Object.keys(bySize).filter((size) => !sizes.includes(size))]
  const rows = order.filter((size) => bySize[size]).map((size) => [size, bySize[size]])
  const most = Math.max(...rows.map(([, units]) => units))

  return (
    <ul className="space-y-3">
      {rows.map(([size, units]) => (
        <li key={size} className="grid grid-cols-[4.5rem_minmax(0,1fr)_2.5rem] items-center gap-3 text-sm">
          <span className="text-white/80">{size}</span>
          <span className="h-3 overflow-hidden rounded-full bg-white/10">
            <span className="block h-full rounded-full bg-linear-to-r from-brand-blue to-brand-light" style={{ width: `${(units / most) * 100}%` }} />
          </span>
          <span className="text-right font-medium">{units}</span>
        </li>
      ))}
    </ul>
  )
}

export default function VendorAnalyticsDetailsPage() {
  const { id } = useParams()
  const { getProduct, orders } = useVendor()
  const params = useListParams()
  const period = validPeriod(params.get('period'))
  const product = getProduct(id)

  if (!product) return <VendorNotFound title="Product not found" backTo={PATHS.vendorAnalytics} />

  const stats = productSales(ordersInPeriod(orders, period), product.id)
  const backTo = `${PATHS.vendorAnalytics}${period ? `?period=${period}` : ''}`

  return (
    <div>
      <DetailsHeader title="View Details" subtitle={`Sales, ${periodLabel(period).toLowerCase()}`} backTo={backTo}>
        <PeriodSelect value={period} onChange={(value) => params.set({ period: value })} />
        <Link to={generatePath(PATHS.vendorProduct, { id: product.id })} className={`${actionButton} gap-2 bg-brand hover:bg-brand-hover`}>
          <PenLine aria-hidden="true" className="size-4" />
          Manage Product
        </Link>
      </DetailsHeader>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)]">
        <div className="relative w-full max-w-80">
          <img src={imageSrc(product.images[0])} alt={product.name} className="aspect-square w-full rounded-lg bg-white object-cover" />
          {product.mixDesign && <span className="absolute top-2 right-2 rounded-sm bg-[#4457ff] px-2 py-1 text-xs">Mix Design</span>}
        </div>

        <div className="min-w-0 space-y-6">
          <div>
            <h2 className="font-heading text-3xl font-semibold break-words lg:text-4xl">{product.name}</h2>
            <p className="mt-2 bg-linear-to-r from-brand-blue to-brand-light bg-clip-text font-heading text-3xl font-bold text-transparent">
              {formatPrice(vendorSalePrice(product))}
            </p>
            <p className="mt-2 text-lg">Total Sold: <span className="font-semibold text-emerald-300">{stats.units}</span></p>
          </div>

          <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Figure label="Order Value" value={formatPrice(stats.revenue)} />
            <Figure label="Orders" value={stats.orders} />
            <Figure label="Returned" value={stats.returned} />
            <Figure label="In Stock" value={product.stock} />
          </dl>

          <section aria-labelledby="by-size" className={`${vendorCard} p-5 sm:p-6`}>
            <h3 id="by-size" className="mb-4 font-heading text-2xl font-semibold">Sold by Size</h3>
            {stats.units > 0 ? (
              <SizeBars bySize={stats.bySize} sizes={product.sizes} />
            ) : (
              <p className="text-white/60">No sales {period ? 'in this period' : 'yet'}.</p>
            )}
          </section>

          {stats.sales.length > 0 && (
            <section aria-labelledby="recent-sales" className={vendorCard}>
              <h3 id="recent-sales" className="px-5 pt-5 pb-3 font-heading text-2xl font-semibold sm:px-6">Recent Sales</h3>
              <div className="overflow-x-auto">
                <table className="w-full min-w-120">
                  <thead className="border-y border-white/30 bg-white/5">
                    <tr>
                      <th scope="col" className={th}>Order</th>
                      <th scope="col" className={th}>Date</th>
                      <th scope="col" className={th}>Size</th>
                      <th scope="col" className={th}>Qty</th>
                      <th scope="col" className={`${th} text-right`}>Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {stats.sales.slice(0, RECENT_SALES).map(({ order, line }) => (
                      <tr key={`${order.id}-${line.size}`}>
                        <td className={td}>
                          <Link to={generatePath(PATHS.vendorOrder, { id: order.id })} className="font-medium text-brand-light underline-offset-4 hover:underline">
                            {order.orderNumber}
                          </Link>
                        </td>
                        <td className={`${td} text-white/75`}>{formatDateTime(order.placedAt)}</td>
                        <td className={td}>{line.size || 'One size'}</td>
                        <td className={td}>{line.quantity}</td>
                        <td className={`${td} text-right`}>{formatPrice(getSalePrice(line) * line.quantity)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          <section aria-labelledby="description-title" className={`${vendorCard} p-5 sm:p-6`}>
            <h3 id="description-title" className="mb-3 font-heading text-2xl font-semibold">Description</h3>
            <p className="leading-relaxed whitespace-pre-line text-white/80">{product.description}</p>
            <p className="mt-4 text-sm text-white/55">{categoryLabel(product.category)}</p>
          </section>

          {(product.mixDesign || product.customDesign) && (
            <ul className="flex flex-wrap gap-x-6 gap-y-2 font-heading text-xl">
              {product.mixDesign && <li className="flex items-center gap-2"><Shapes aria-hidden="true" className="size-5 text-brand-light" />Mix Design Available</li>}
              {product.customDesign && <li className="flex items-center gap-2"><Palette aria-hidden="true" className="size-5 text-accent-light" />Custom Design Available</li>}
            </ul>
          )}
        </div>
      </div>
      <p className="mt-6 text-center text-xs text-white/50">Worked out from the sample orders, minus items returned for a refund.</p>
    </div>
  )
}
