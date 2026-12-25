import { BadgeDollarSign, Boxes, Hourglass, PackageCheck } from 'lucide-react'
import { generatePath, Link } from 'react-router'
import OrderStatusSelect from '../../components/vendor-portal/OrderStatusSelect'
import SectionHeader from '../../components/vendor-portal/SectionHeader'
import { smallButton, vendorCard } from '../../components/vendor-portal/styles'
import StockBadge from '../../components/product/StockBadge'
import { useVendor } from '../../context/vendorContext'
import { orderTotal } from '../../data/vendorPortal'
import { imageSrc, vendorSalePrice } from '../../data/vendorProducts'
import { PATHS } from '../../routes/paths'
import { formatDateTime } from '../../utils/dates'
import { formatPrice } from '../../utils/pricing'

const RECENT = 4

function StatCard({ icon: Icon, value, label, tone }) {
  return (
    <li className="flex flex-col justify-between gap-4 rounded-xl border-l-4 border-brand bg-linear-to-br from-white/8 to-brand/15 p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <span className={`inline-flex size-10 shrink-0 items-center justify-center rounded-lg sm:size-11 ${tone}`}>
          <Icon aria-hidden="true" className="size-6" />
        </span>
        <span className="text-xl font-semibold min-[380px]:text-2xl sm:text-3xl lg:text-[34px]">{value}</span>
      </div>
      <span className="text-sm text-brand-light">{label}</span>
    </li>
  )
}

const th = 'px-5 py-3 text-left text-sm font-medium whitespace-nowrap'
const td = 'px-5 py-3 text-sm whitespace-nowrap'

export default function VendorDashboardPage() {
  const { orders, products, setOrderStatus } = useVendor()
  const completed = orders.filter(({ status }) => status === 'completed')
  const sales = completed.reduce((sum, order) => sum + orderTotal(order), 0)

  return (
    <div className="space-y-6">
      <h1 className="sr-only">Shop dashboard</h1>
      <ul className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatCard icon={Hourglass} value={orders.length - completed.length} label="Pending Orders" tone="bg-amber-400/20 text-amber-300" />
        <StatCard icon={PackageCheck} value={completed.length} label="Completed Orders" tone="bg-emerald-400/20 text-emerald-300" />
        <StatCard icon={BadgeDollarSign} value={formatPrice(sales)} label="Total Sales" tone="bg-brand-blue/25 text-[#9cc3ff]" />
        <StatCard icon={Boxes} value={products.length} label="Total Products" tone="bg-accent-light/25 text-[#f0a8ff]" />
      </ul>

      <section aria-labelledby="recent-orders" className={vendorCard}>
        <SectionHeader id="recent-orders" title="Recent Orders" viewAllTo={PATHS.vendorOrders} />
        <div className="overflow-x-auto">
          <table className="w-full min-w-170">
            <thead className="border-b border-white/30">
              <tr>
                <th scope="col" className={th}>Order</th>
                <th scope="col" className={th}>Date &amp; Time</th>
                <th scope="col" className={th}>Customer</th>
                <th scope="col" className={th}>Total</th>
                <th scope="col" className={th}>Status</th>
                <th scope="col" className={`${th} text-right`}><span className="sr-only">Action</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {orders.slice(0, RECENT).map((order) => (
                <tr key={order.id}>
                  <td className={`${td} font-medium`}>{order.orderNumber}</td>
                  <td className={`${td} text-white/75`}>{formatDateTime(order.placedAt)}</td>
                  <td className={td}>{order.customer.name}</td>
                  <td className={td}>{formatPrice(orderTotal(order))}</td>
                  <td className={td}><OrderStatusSelect order={order} onChange={(status) => setOrderStatus(order.id, status)} /></td>
                  <td className={`${td} text-right`}>
                    <Link to={generatePath(PATHS.vendorOrder, { id: order.id })} aria-label={`View details of ${order.orderNumber}`} className={smallButton}>
                      View Details
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="recent-products" className={vendorCard}>
        <SectionHeader id="recent-products" title="Recent Products" viewAllTo={PATHS.vendorProducts} />
        <div className="overflow-x-auto">
          <table className="w-full min-w-140">
            <thead className="border-b border-white/30">
              <tr>
                <th scope="col" className={th}>Product</th>
                <th scope="col" className={th}>Price</th>
                <th scope="col" className={th}>Status</th>
                <th scope="col" className={`${th} text-right`}><span className="sr-only">Action</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {products.slice(0, RECENT).map((product) => (
                <tr key={product.id}>
                  <td className={td}>
                    <span className="flex items-center gap-3">
                      <img src={imageSrc(product.images[0])} alt="" className="size-9 rounded-sm bg-white object-cover" />
                      {product.name}
                    </span>
                  </td>
                  <td className={td}>{formatPrice(vendorSalePrice(product))}</td>
                  <td className={td}><StockBadge stock={product.stock} /></td>
                  <td className={`${td} text-right`}>
                    <Link to={generatePath(PATHS.vendorProduct, { id: product.id })} aria-label={`View ${product.name}`} className={smallButton}>
                      View Details
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <p className="text-center text-xs text-white/50">
        Orders are samples. Status changes are saved in this browser until orders are connected.
      </p>
    </div>
  )
}
