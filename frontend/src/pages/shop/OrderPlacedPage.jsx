import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { Navigate, useLocation } from 'react-router'
import DealsBanner from '../../components/checkout/DealsBanner'
import OrderLines from '../../components/checkout/OrderLines'
import OrderTotals from '../../components/checkout/OrderTotals'
import SuccessMark from '../../components/checkout/SuccessMark'
import PageShell from '../../components/layout/PageShell'
import TextLink from '../../components/ui/TextLink'
import Recommendations from '../../components/product/Recommendations'
import { getProduct } from '../../data/products'
import { PATHS } from '../../routes/paths'

const DETAILS_ID = 'order-details'

export default function OrderPlacedPage() {
  const order = useLocation().state?.order
  const [detailsOpen, setDetailsOpen] = useState(false)

  // Opened directly, without placing an order.
  if (!order) return <Navigate to={PATHS.home} replace />

  const lines = order.items.map(({ id, slug, size, quantity, price, discount }) => ({
    id,
    product: { ...getProduct(slug), price, discount },
    size,
    quantity,
  }))
  const itemCount = lines.reduce((sum, { quantity }) => sum + quantity, 0)

  return (
    <PageShell>
      <div className="pt-6 pb-12 text-center lg:pt-12">
        <SuccessMark />
        <h1 className="mt-8 font-heading text-4xl font-semibold lg:text-[52px] lg:leading-tight">
          <span className="bg-linear-to-r from-[#a349ff] via-[#d94fc0] to-[#f0a35e] bg-clip-text text-transparent">
            Thank you for your Order
          </span>
        </h1>
        {/* TODO: show the order number from the orders API once it is connected. */}
        <p className="mt-4 text-white/70 lg:text-xl">
          This is a demo order. No payment was taken and nothing will be shipped.
        </p>
        {order.orderNumber && (
          <p className="mt-3 text-white/60">
            Saved as {order.orderNumber} in{' '}
            <TextLink to={PATHS.dashboard}>My Dashboard</TextLink>.
          </p>
        )}
      </div>

      <section
        aria-label="Your order"
        className="gradient-outline rounded-lg bg-[#1b0326]/60 p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-medium">
            {itemCount} {itemCount === 1 ? 'item' : 'items'}
          </h2>
          <button
            type="button"
            onClick={() => setDetailsOpen((open) => !open)}
            aria-expanded={detailsOpen}
            aria-controls={DETAILS_ID}
            className="inline-flex cursor-pointer items-center gap-2 rounded-md font-medium text-brand-light transition-colors duration-200 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand lg:text-lg"
          >
            {detailsOpen ? 'Hide Order' : 'View Order'}
            <ChevronDown
              aria-hidden="true"
              className={`size-5 transition-transform duration-200 ${detailsOpen ? 'rotate-180' : ''}`}
            />
          </button>
        </div>
        <ul className="mt-4 flex flex-wrap gap-2.5">
          {lines.map(({ id, product }) => (
            <li key={id}>
              <img src={product.image} alt={product.name} className="size-15 rounded-sm object-cover" />
            </li>
          ))}
        </ul>
        <div id={DETAILS_ID} hidden={!detailsOpen} className="mt-6 max-w-110 space-y-6">
          <OrderLines lines={lines} />
          <OrderTotals totals={order.totals} />
        </div>
      </section>

      <div className="mt-7">
        <DealsBanner />
      </div>
      <div className="mt-12">
        <Recommendations excludeSlugs={lines.map(({ product }) => product.slug)} />
      </div>
    </PageShell>
  )
}
