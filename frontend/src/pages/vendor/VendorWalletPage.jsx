import { ArrowDownToLine, Coins, CreditCard } from 'lucide-react'
import { Link } from 'react-router'
import PageHeader from '../../components/layout/PageHeader'
import { vendorCard } from '../../components/vendor-portal/styles'
import { useAccountArea } from '../../context/accountArea'
import { PATHS } from '../../routes/paths'
import { formatDateTime } from '../../utils/dates'
import { formatPrice } from '../../utils/pricing'

const actionStyle =
  'inline-flex h-12 items-center justify-center gap-2 rounded-xl text-sm font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'

export default function VendorWalletPage() {
  const { wallet } = useAccountArea()

  return (
    <div>
      <PageHeader title="My Wallet" backTo={PATHS.vendorProfile} />
      <div className="mx-auto max-w-150">
        <section aria-label="Balance" className="relative overflow-hidden rounded-2xl bg-linear-to-br from-brand to-accent-light p-6 sm:p-8">
          <p className="flex items-center gap-2 text-sm font-medium tracking-wide uppercase">
            <Coins aria-hidden="true" className="size-4" />
            Balance
          </p>
          <p className="mt-2 text-3xl font-semibold sm:text-4xl">{formatPrice(wallet.balance)}</p>
          <span
            aria-hidden="true"
            className="absolute -top-4 -right-4 flex size-28 items-center justify-center rounded-full bg-amber-400/90 text-5xl font-bold text-amber-700 shadow-[inset_0_-6px_0_rgb(180_83_9/0.4)] sm:size-32"
          >
            $
          </span>
        </section>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <Link to={PATHS.vendorPaymentMethods} className={`${actionStyle} border border-brand-light/70 text-[#d9a8ff] hover:bg-white/5`}>
            <CreditCard aria-hidden="true" className="size-4" />
            Payment Method
          </Link>
          <Link to={PATHS.vendorWithdraw} className={`${actionStyle} bg-brand hover:bg-brand-hover`}>
            <ArrowDownToLine aria-hidden="true" className="size-4" />
            Withdraw
          </Link>
        </div>

        <section aria-labelledby="history-title" className={`${vendorCard} mt-6 p-5 sm:p-6`}>
          <h2 id="history-title" className="mb-3 font-medium">Recent History</h2>
          {wallet.history.length > 0 ? (
            <ul className="divide-y divide-white/10">
              {wallet.history.map(({ id, label, amount, date }) => (
                <li key={id} className="flex items-center justify-between gap-4 py-3 text-sm">
                  <span className="min-w-0">
                    <span className="block">{label}</span>
                    <span className="block text-xs text-white/50">{formatDateTime(date)}</span>
                  </span>
                  <span className={`shrink-0 font-medium ${amount > 0 ? 'text-emerald-400' : 'text-[#ff7d9d]'}`}>
                    {amount > 0 ? '+' : '−'}
                    {formatPrice(Math.abs(amount))}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-6 text-center text-white/60">No delivered orders yet.</p>
          )}
        </section>
        <p className="mt-4 text-center text-xs text-white/50">
          Worked out from delivered sample orders, minus refunds. Payouts are not connected yet.
        </p>
      </div>
    </div>
  )
}
