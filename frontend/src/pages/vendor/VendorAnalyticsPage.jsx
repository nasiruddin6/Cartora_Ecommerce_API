import { BadgeDollarSign, PackageCheck, ShoppingBag, Undo2 } from 'lucide-react'
import { generatePath } from 'react-router'
import Pagination from '../../components/ui/Pagination'
import PeriodSelect from '../../components/vendor-portal/PeriodSelect'
import StatCard from '../../components/vendor-portal/StatCard'
import { vendorCard } from '../../components/vendor-portal/styles'
import VendorProductCard from '../../components/vendor-portal/VendorProductCard'
import { useVendor } from '../../context/vendorContext'
import { ordersInPeriod, periodLabel, rankProducts, totals, validPeriod } from '../../data/vendorAnalytics'
import { PRODUCT_PAGE_SIZE } from '../../data/vendorProducts'
import useListParams from '../../hooks/useListParams'
import { PATHS } from '../../routes/paths'
import { formatPrice } from '../../utils/pricing'

/** Shop sales for a period, and the products ranked by units sold. */
export default function VendorAnalyticsPage() {
  const { orders, products } = useVendor()
  const params = useListParams()
  const period = validPeriod(params.get('period'))

  const inPeriod = ordersInPeriod(orders, period)
  const ranked = rankProducts(inPeriod, products)
  const sum = totals(ranked)

  const pageCount = Math.max(1, Math.ceil(ranked.length / PRODUCT_PAGE_SIZE))
  const page = Math.min(pageCount, Math.max(1, Number.parseInt(params.get('page'), 10) || 1))
  const first = (page - 1) * PRODUCT_PAGE_SIZE
  const shown = ranked.slice(first, first + PRODUCT_PAGE_SIZE)
  const detailsLink = (id) => `${generatePath(PATHS.vendorAnalyticsProduct, { id })}${period ? `?period=${period}` : ''}`

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-heading text-3xl font-semibold">Analytics</h1>
        <PeriodSelect value={period} onChange={(value) => params.set({ period: value })} />
      </div>

      <section aria-label={`Totals, ${periodLabel(period)}`}>
        <ul className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          <StatCard icon={PackageCheck} value={sum.units} label="Units Sold" tone="bg-emerald-400/20 text-emerald-300" />
          <StatCard icon={BadgeDollarSign} value={formatPrice(sum.revenue)} label="Order Value" tone="bg-brand-blue/25 text-[#9cc3ff]" />
          <StatCard icon={ShoppingBag} value={inPeriod.length} label="Orders" tone="bg-accent-light/25 text-[#f0a8ff]" />
          <StatCard icon={Undo2} value={sum.returned} label="Units Returned" tone="bg-amber-400/20 text-amber-300" />
        </ul>
      </section>

      <section aria-labelledby="most-selling">
        <h2 id="most-selling" className="mb-4 font-heading text-2xl font-semibold">Most Selling Products</h2>
        <div className={vendorCard}>
          {shown.length > 0 ? (
            <ul className="grid grid-cols-1 gap-4 p-5 min-[480px]:grid-cols-2 xl:grid-cols-3">
              {shown.map(({ product, stats }, index) => (
                <li key={product.id}>
                  <VendorProductCard product={product} to={detailsLink(product.id)} rank={stats.units > 0 ? first + index + 1 : undefined}>
                    <p className="mt-1 flex flex-wrap justify-between gap-x-3 border-t border-white/10 pt-2 text-sm">
                      {stats.units > 0 ? (
                        <>
                          <span className="font-medium text-emerald-300">{stats.units} sold</span>
                          <span className="text-white/70">{formatPrice(stats.revenue)}</span>
                        </>
                      ) : (
                        <span className="text-white/55">No sales {period ? 'in this period' : 'yet'}</span>
                      )}
                    </p>
                  </VendorProductCard>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-5 py-14 text-center text-white/60">Add products to see how they sell.</p>
          )}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 px-5 py-4">
            <Pagination page={page} pageCount={pageCount} onChange={(next) => params.set({ page: next })} label="Product pages" />
            <p className="ml-auto text-sm text-white/55">{ranked.length} {ranked.length === 1 ? 'result' : 'results'}</p>
          </div>
        </div>
      </section>

      <p className="text-center text-xs text-white/50">
        Worked out from the sample orders: every order placed counts, and items returned for a refund are taken off.
      </p>
    </div>
  )
}
