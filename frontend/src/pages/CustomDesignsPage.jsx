import { Shirt } from 'lucide-react'
import { createSearchParams, Link, useLocation } from 'react-router'
import PageIntro from '../components/layout/PageIntro'
import PageShell from '../components/layout/PageShell'
import ItemCell from '../components/shop/ItemCell'
import ItemList from '../components/shop/ItemList'
import ItemProduct from '../components/shop/ItemProduct'
import { pillButton } from '../components/shop/styles'
import EmptyState from '../components/ui/EmptyState'
import { useInbox } from '../context/inboxContext'
import { getProduct } from '../data/products'
import { PATHS } from '../routes/paths'
import { formatPrice } from '../utils/pricing'

const COLUMNS = ['Product', 'Price', 'Status']
const GRID = 'lg:grid-cols-[2.2fr_1fr_1fr_160px]'

const STATUSES = {
  pending: { label: 'Pending', style: 'bg-amber-400/15 text-amber-300' },
  approved: { label: 'Approved', style: 'bg-brand/25 text-[#c99bff]' },
  cancelled: { label: 'Cancelled', style: 'bg-danger/20 text-[#ff7d9d]' },
  ordered: { label: 'Ordered', style: 'bg-emerald-400/15 text-emerald-300' },
}

export default function CustomDesignsPage() {
  const { designRequests } = useInbox()
  const submitted = useLocation().state?.submitted

  return (
    <PageShell>
      <PageIntro
        title="Custom Design Management"
        text="Track your custom design requests in one place. Once a vendor reviews and approves a design, you can order it at the price they quote."
      />
      {submitted && (
        <p role="status" className="mb-6 rounded-lg border border-brand/50 bg-brand/15 px-4 py-3 text-sm">
          Your request is saved on this device. Vendors cannot receive requests until the
          marketplace is connected.
        </p>
      )}
      {designRequests.length === 0 ? (
        <EmptyState
          icon={Shirt}
          title="No design requests yet"
          text="Open a product marked Mix Design and choose Custom Design to start one."
        />
      ) : (
        <ItemList columns={COLUMNS} gridClass={GRID}>
          {designRequests.map((request) => {
            const status = STATUSES[request.status]
            const canOrder = request.status === 'approved'
            return (
              <li key={request.id} className={`relative grid gap-4 py-4 lg:items-center ${GRID}`}>
                <ItemProduct product={getProduct(request.slug)} />
                <ItemCell label="Price">
                  <span className="font-medium">
                    {request.price ? formatPrice(request.price) : 'Awaiting quote'}
                  </span>
                </ItemCell>
                <ItemCell label="Status">
                  <span className={`inline-block rounded-sm px-3 py-1 text-sm ${status.style}`}>
                    {status.label}
                  </span>
                </ItemCell>
                {canOrder ? (
                  <Link
                    to={{
                      pathname: PATHS.checkout,
                      search: createSearchParams({ design: request.id }).toString(),
                    }}
                    className={`${pillButton} w-full lg:w-38`}
                  >
                    Order Now
                  </Link>
                ) : (
                  <button
                    type="button"
                    disabled
                    aria-label="Order Now, available once the vendor approves"
                    className={`${pillButton} w-full lg:w-38`}>
                    Order Now
                  </button>
                )}
              </li>
            )
          })}
        </ItemList>
      )}
      {designRequests.some(({ id }) => id.startsWith('sample-')) && (
        <p className="mt-4 text-sm text-white/50">
          The approved and cancelled rows are samples, shown until vendors can reply to requests.
        </p>
      )}
    </PageShell>
  )
}
