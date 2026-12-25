import { useState } from 'react'
import { PackageOpen } from 'lucide-react'
import { generatePath, Link, useSearchParams } from 'react-router'
import OrderCard from '../../components/dashboard/OrderCard'
import ReviewModal from '../../components/dashboard/ReviewModal'
import PromptModal from '../../components/checkout/PromptModal'
import PageIntro from '../../components/layout/PageIntro'
import PageShell from '../../components/layout/PageShell'
import Recommendations from '../../components/product/Recommendations'
import { pillButton } from '../../components/shop/styles'
import { useOrders } from '../../context/ordersContext'
import { ORDER_STATUSES, RETURN_STATUSES } from '../../data/orders'
import { PATHS } from '../../routes/paths'
import { parseTip } from '../../utils/tips'

const smallButton = 'inline-flex h-9 cursor-pointer items-center justify-center rounded-lg px-4 text-xs font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'

const TABS = [
  ['orders', 'Orders'],
  ['returns', 'Returns'],
]

export default function DashboardPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { orders, saveReview } = useOrders()
  const [reviewing, setReviewing] = useState(null)
  const [tipping, setTipping] = useState(null)
  const [notice, setNotice] = useState('')
  const tab = searchParams.get('tab') === 'returns' ? 'returns' : 'orders'
  const lines = tab === 'returns' ? orders.filter((line) => line.return) : orders.filter((line) => !line.return)

  return (
    <PageShell>
      <PageIntro title="My Dashboard" text="View all of your order history and keep track of your shopping." />
      <div className="flex flex-col items-center gap-4 sm:relative">
        <div role="tablist" aria-label="Order lists" className="inline-flex rounded-lg bg-white/15 p-1">
          {TABS.map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              onClick={() => {
                setNotice('')
                setSearchParams(id === 'orders' ? {} : { tab: id }, { replace: true, preventScrollReset: true })
              }}
              className={`h-9 w-32 cursor-pointer rounded-md text-sm font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-brand ${tab === id ? 'bg-brand' : 'text-white/75 hover:text-white'}`}
            >
              {label}
            </button>
          ))}
        </div>
        <Link to={PATHS.deliveries} className={`${pillButton} h-10 rounded-lg px-5 sm:absolute sm:top-0 sm:right-0`}>
          Request A Delivery
        </Link>
      </div>

      {notice && (
        <p role="status" className="mx-auto mt-8 max-w-250 rounded-lg border border-brand/50 bg-brand/15 px-4 py-3 text-sm">
          {notice}
        </p>
      )}

      <div role="tabpanel" aria-label={tab === 'orders' ? 'Orders' : 'Returns'} className="mx-auto mt-8 max-w-250">
        {lines.length === 0 ? (
          <div className="flex flex-col items-center rounded-lg border border-white/15 bg-card px-6 py-14 text-center">
            <PackageOpen aria-hidden="true" className="size-12 text-brand-light" strokeWidth={1.5} />
            <p className="mt-4 text-white/65">{tab === 'orders' ? 'You have no orders yet.' : 'You have no returns.'}</p>
          </div>
        ) : (
          <ul className="space-y-5">
            {lines.map((line) => {
              const detailsPath = generatePath(PATHS.orderDetails, { id: line.id })
              const status = line.return ? RETURN_STATUSES[line.return.status] : ORDER_STATUSES[line.status]
              const canTip = !line.return && line.method === 'delivery' && ['picked', 'completed'].includes(line.status)
              return (
                <OrderCard key={line.id} line={line} status={status}>
                  <Link to={detailsPath} className={`${smallButton} bg-brand hover:bg-brand-hover`}>View Details</Link>
                  {!line.return && line.status === 'completed' && !line.review && (
                    <button type="button" onClick={() => setReviewing(line)} className={`${smallButton} bg-emerald-600 hover:bg-emerald-500`}>
                      Leave Review
                    </button>
                  )}
                  {canTip && (
                    <button type="button" onClick={() => setTipping(line)} className={`${smallButton} bg-accent hover:bg-accent-light`}>
                      Reward Driver
                    </button>
                  )}
                </OrderCard>
              )
            })}
          </ul>
        )}
        {lines.some(({ sample }) => sample) && (
          <p className="mt-4 text-sm text-white/50">
            Rows marked “Sample” show order states that vendors and drivers will set once orders are connected.
          </p>
        )}
      </div>

      <div className="mt-16">
        <Recommendations excludeSlugs={orders.map(({ slug }) => slug)} />
      </div>

      {reviewing && (
        <ReviewModal
          open
          onClose={() => setReviewing(null)}
          withDriver={reviewing.method === 'delivery'}
          onSubmit={(review) => {
            // TODO: publish the review through the reviews API.
            saveReview(reviewing.id, review)
            setNotice('Thank you. Your review is saved on this device and will be published once reviews are connected.')
          }}
        />
      )}
      <PromptModal
        open={Boolean(tipping)}
        onClose={() => setTipping(null)}
        title="Rewards"
        text="Support your driver with a reward."
        label="Amount in USD"
        placeholder="Enter Amount"
        inputMode="decimal"
        autoComplete="off"
        onSubmit={(input) => {
          const { error } = parseTip(input)
          if (error) return error
          // TODO: charge the reward through the payments API.
          setNotice('Rewards are not charged yet, because payments are not connected.')
        }}
      />
    </PageShell>
  )
}
