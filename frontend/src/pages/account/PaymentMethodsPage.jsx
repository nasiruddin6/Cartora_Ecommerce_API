import { useState } from 'react'
import { CreditCard, Plus, Trash2 } from 'lucide-react'
import { Link } from 'react-router'
import CardRow from '../../components/account/CardRow'
import PageHeader from '../../components/layout/PageHeader'
import PageShell from '../../components/layout/PageShell'
import ConfirmModal from '../../components/ui/ConfirmModal'
import { useAccount } from '../../context/accountContext'
import { PATHS } from '../../routes/paths'

export default function PaymentMethodsPage() {
  const { cards, removeCard } = useAccount()
  const [deleting, setDeleting] = useState(null)

  return (
    <PageShell>
      <PageHeader title="Payment Methods" backTo={PATHS.settings} />
      <div className="mx-auto max-w-120">
        <Link
          to={PATHS.addCard}
          className="flex h-11 items-center justify-center gap-2 rounded-lg border border-brand bg-brand/15 text-sm text-brand-light transition-colors duration-200 hover:bg-brand hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          <Plus aria-hidden="true" className="size-4" />
          Add Card
        </Link>
        <h2 className="mt-8 mb-3 text-sm text-white/70">Your Cards</h2>
        {cards.length === 0 ? (
          <div className="flex flex-col items-center rounded-lg border border-white/10 bg-card/70 px-6 py-10 text-center">
            <CreditCard aria-hidden="true" className="size-10 text-brand-light" strokeWidth={1.5} />
            <p className="mt-3 text-white/60">No saved cards yet.</p>
          </div>
        ) : (
          <ul className="space-y-2">
            {cards.map((card) => (
              <li key={card.id} className="flex items-center justify-between gap-3 rounded-lg bg-white/5 px-4 py-3">
                <CardRow card={card} />
                <button
                  type="button"
                  onClick={() => setDeleting(card)}
                  aria-label={`Delete card ending in ${card.last4}`}
                  className="inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full text-danger transition-colors duration-200 hover:bg-danger/15 focus-visible:outline-2 focus-visible:outline-brand"
                >
                  <Trash2 aria-hidden="true" className="size-5" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <ConfirmModal
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        title="Delete Card"
        text={deleting ? `Do you want to delete the card ending in ${deleting.last4}?` : ''}
        confirmLabel="Delete"
        tone="danger"
        onConfirm={() => {
          removeCard(deleting.id)
          setDeleting(null)
        }}
      />
    </PageShell>
  )
}
