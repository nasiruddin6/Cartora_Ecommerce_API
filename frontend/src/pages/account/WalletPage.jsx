import { useState } from 'react'
import { ArrowDownToLine, Coins, Plus } from 'lucide-react'
import { Link } from 'react-router'
import PaymentMethodModal from '../../components/account/PaymentMethodModal'
import { accountCard } from '../../components/account/styles'
import PageHeader from '../../components/layout/PageHeader'
import PageShell from '../../components/layout/PageShell'
import { pillButton } from '../../components/shop/styles'
import { SAMPLE_WALLET } from '../../data/account'
import { PATHS } from '../../routes/paths'
import { formatDateTime } from '../../utils/dates'
import { formatPrice } from '../../utils/pricing'

const actionStyle = `${pillButton} h-10 gap-2 rounded-lg px-4`

export default function WalletPage() {
  const [methodOpen, setMethodOpen] = useState(false)
  const { balance, history } = SAMPLE_WALLET

  return (
    <PageShell>
      <PageHeader title="Wallet" backTo={PATHS.profile} />
      <div className="mx-auto max-w-120">
        <section
          aria-label="Balance"
          className="relative overflow-hidden rounded-2xl bg-linear-to-br from-brand to-accent-light p-6"
        >
          <p className="flex items-center gap-2 text-sm font-medium tracking-wide uppercase">
            <Coins aria-hidden="true" className="size-4" />
            Balance
          </p>
          <p className="mt-2 text-3xl font-semibold">{formatPrice(balance)}</p>
          <span
            aria-hidden="true"
            className="absolute -top-4 -right-4 flex size-28 items-center justify-center rounded-full bg-amber-400/90 text-5xl font-bold text-amber-700 shadow-[inset_0_-6px_0_rgb(180_83_9/0.4)]"
          >
            $
          </span>
        </section>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <button type="button" onClick={() => setMethodOpen(true)} className={actionStyle}>
            <Plus aria-hidden="true" className="size-4" />
            Add Money
          </button>
          <Link to={PATHS.withdraw} className={actionStyle}>
            <ArrowDownToLine aria-hidden="true" className="size-4" />
            Withdraw
          </Link>
        </div>

        <section aria-labelledby="history-title" className={`${accountCard} mt-6 p-5`}>
          <h2 id="history-title" className="mb-3 font-medium">
            Recent History
          </h2>
          <ul className="divide-y divide-white/10">
            {history.map(({ id, label, amount, date }) => (
              <li key={id} className="flex items-center justify-between gap-4 py-3 text-sm">
                <span>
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
        </section>
        <p className="mt-4 text-center text-xs text-white/50">
          The balance and history are samples, shown until payments are connected.
        </p>
      </div>
      <PaymentMethodModal open={methodOpen} onClose={() => setMethodOpen(false)} />
    </PageShell>
  )
}
