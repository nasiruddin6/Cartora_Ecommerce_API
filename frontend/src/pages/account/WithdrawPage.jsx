import { useState } from 'react'
import { Plus } from 'lucide-react'
import { Link } from 'react-router'
import CardRow from '../../components/account/CardRow'
import PageHeader from '../../components/layout/PageHeader'
import PageShell from '../../components/layout/PageShell'
import ConfirmModal from '../../components/ui/ConfirmModal'
import FormField from '../../components/ui/FormField'
import SubmitButton from '../../components/ui/SubmitButton'
import { useAccount } from '../../context/accountContext'
import { MIN_WITHDRAWAL, SAMPLE_WALLET, WITHDRAWAL_FEE_PERCENT } from '../../data/account'
import { PATHS } from '../../routes/paths'
import { formatPrice, roundToCents } from '../../utils/pricing'

export default function WithdrawPage() {
  const { cards } = useAccount()
  const [amount, setAmount] = useState('')
  const [cardId, setCardId] = useState('')
  const [errors, setErrors] = useState({})
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [notice, setNotice] = useState('')

  const value = roundToCents(Number(amount))
  const fee = roundToCents((value * WITHDRAWAL_FEE_PERCENT) / 100)

  const handleSubmit = (event) => {
    event.preventDefault()
    const next = {}
    if (!amount.trim() || !(value > 0)) next.amount = 'Enter an amount.'
    else if (value < MIN_WITHDRAWAL) next.amount = `The minimum is ${formatPrice(MIN_WITHDRAWAL)}.`
    else if (value > SAMPLE_WALLET.balance) next.amount = 'This is more than your balance.'
    if (!cards.some(({ id }) => id === cardId)) next.card = 'Choose a card.'
    setErrors(next)
    setNotice('')
    if (Object.keys(next).length === 0) setConfirmOpen(true)
  }

  return (
    <PageShell>
      <PageHeader title="Withdraw Request" backTo={PATHS.wallet} />
      <form onSubmit={handleSubmit} noValidate className="mx-auto max-w-120 space-y-6">
        <div>
          <FormField
            label="Enter Amount"
            name="amount"
            inputMode="decimal"
            placeholder="Enter amount in USD"
            value={amount}
            error={errors.amount}
            onChange={(event) => {
              setAmount(event.target.value)
              setErrors((current) => ({ ...current, amount: '' }))
            }}
          />
          <p className="mt-1.5 text-xs text-white/50">Available: {formatPrice(SAMPLE_WALLET.balance)}</p>
        </div>

        <fieldset aria-describedby={errors.card ? 'card-error' : undefined}>
          <legend className="mb-2 text-sm">Select Card</legend>
          {cards.length === 0 ? (
            <p className="rounded-lg bg-white/5 px-4 py-3 text-sm text-white/60">You have no saved cards yet.</p>
          ) : (
            <div className="space-y-2">
              {cards.map((card) => (
                <label
                  key={card.id}
                  className="flex cursor-pointer items-center gap-3 rounded-lg border border-white/10 bg-white/5 px-4 py-3 transition-colors duration-200 has-checked:border-brand-light has-checked:bg-brand/15 has-focus-visible:outline-2 has-focus-visible:outline-brand hover:border-brand-light"
                >
                  <input
                    type="radio"
                    name="card"
                    checked={cardId === card.id}
                    onChange={() => {
                      setCardId(card.id)
                      setErrors((current) => ({ ...current, card: '' }))
                    }}
                    className="size-4 accent-brand"
                  />
                  <CardRow card={card} />
                </label>
              ))}
            </div>
          )}
          {errors.card && <p id="card-error" className="mt-2 text-sm text-danger">{errors.card}</p>}
        </fieldset>

        <Link
          to={PATHS.addCard}
          className="flex h-11 items-center justify-center gap-2 rounded-lg border border-brand text-sm text-brand-light transition-colors duration-200 hover:bg-brand hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          <Plus aria-hidden="true" className="size-4" />
          Add Card
        </Link>
        <SubmitButton>Withdraw</SubmitButton>
        {notice && <p role="status" className="text-center text-sm text-white/75">{notice}</p>}
        <p className="rounded-lg border border-accent/60 bg-accent/10 px-4 py-3 text-xs text-white/70">
          A {WITHDRAWAL_FEE_PERCENT}% fee is taken from each withdrawal. Cartora reviews every request
          before paying it out. If you need help, contact support.
        </p>
      </form>

      {/* TODO: send the request to the payouts API, which checks the real balance and fee. */}
      <ConfirmModal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Confirm Withdrawal Request"
        confirmLabel="Yes, Send"
        onConfirm={() => {
          setConfirmOpen(false)
          setNotice('Withdrawals are not connected yet, so no request was sent and your balance is the same.')
        }}
      >
        <dl className="mt-6 space-y-3">
          <div className="flex justify-between gap-4">
            <dt className="text-white/75">Withdraw Amount</dt>
            <dd>{formatPrice(value)}</dd>
          </div>
          <div className="flex justify-between gap-4 text-sm text-white/60">
            <dt>Fee ({WITHDRAWAL_FEE_PERCENT}%)</dt>
            <dd>−{formatPrice(fee)}</dd>
          </div>
          <div className="flex justify-between gap-4 font-semibold">
            <dt>You Will Receive</dt>
            <dd className="text-emerald-400">{formatPrice(roundToCents(value - fee))}</dd>
          </div>
        </dl>
        <p className="mt-6 text-center text-white/70">Are you sure you want to send this withdrawal request?</p>
      </ConfirmModal>
    </PageShell>
  )
}
