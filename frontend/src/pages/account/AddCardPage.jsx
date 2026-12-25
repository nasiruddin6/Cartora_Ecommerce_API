import { useState } from 'react'
import { BadgeCheck } from 'lucide-react'
import { Link } from 'react-router'
import { accountCard } from '../../components/account/styles'
import PageHeader from '../../components/layout/PageHeader'
import PageShell from '../../components/layout/PageShell'
import FormField from '../../components/ui/FormField'
import Modal from '../../components/ui/Modal'
import SubmitButton from '../../components/ui/SubmitButton'
import { useAccount } from '../../context/accountContext'
import { COUNTRIES } from '../../data/regions'
import useForm from '../../hooks/useForm'
import { PATHS } from '../../routes/paths'
import { cardNumber, cvc, detectBrand, digitsOnly, expiry, formatCardNumber, formatExpiry, parseExpiry } from '../../utils/cards'
import { required } from '../../utils/validation'

export default function AddCardPage() {
  const { addCard } = useAccount()
  const [added, setAdded] = useState(false)

  const { values, setValue, handleSubmit, fieldProps } = useForm({
    initialValues: { number: '', expiry: '', cvc: '', country: '' },
    validators: { number: cardNumber, expiry, cvc, country: required('Country') },
    // TODO: send the card to the payment provider's hosted fields instead, and save the token it returns.
    onSubmit: (card) => {
      const digits = digitsOnly(card.number)
      const { month, year } = parseExpiry(card.expiry)
      // The full number and CVC are dropped here and never stored.
      addCard({ brand: detectBrand(digits), last4: digits.slice(-4), expMonth: month, expYear: year, country: card.country })
      setValue('number', '')
      setValue('cvc', '')
      setValue('expiry', '')
      setAdded(true)
    },
  })

  const brand = detectBrand(digitsOnly(values.number))

  return (
    <PageShell>
      <PageHeader title="Add Card" backTo={PATHS.paymentMethods} />
      <form onSubmit={handleSubmit} noValidate className={`${accountCard} mx-auto max-w-120 space-y-5 p-5 sm:p-7`}>
        <div className="relative">
          <FormField
            label="Card Number"
            inputMode="numeric"
            autoComplete="cc-number"
            placeholder="1234 5678 9012 3456"
            {...fieldProps('number')}
            onChange={(event) => setValue('number', formatCardNumber(event.target.value))}
          />
          {brand && (
            <span className="absolute top-9.5 right-3 rounded-sm bg-white/10 px-2 py-1 text-xs font-medium">{brand}</span>
          )}
        </div>
        <div className="grid grid-cols-2 gap-4">
          <FormField
            label="Expiry Date"
            inputMode="numeric"
            autoComplete="cc-exp"
            placeholder="MM/YY"
            {...fieldProps('expiry')}
            onChange={(event) => setValue('expiry', formatExpiry(event.target.value))}
          />
          <FormField
            label="CVC"
            inputMode="numeric"
            autoComplete="cc-csc"
            placeholder="CVC"
            maxLength={4}
            {...fieldProps('cvc')}
            onChange={(event) => setValue('cvc', digitsOnly(event.target.value))}
          />
        </div>
        <FormField
          label="Country"
          options={Object.keys(COUNTRIES)}
          placeholder="Select country"
          autoComplete="country-name"
          {...fieldProps('country')}
        />
        <SubmitButton>Add Card</SubmitButton>
        <p className="text-center text-xs text-white/50">
          Payments are not connected yet. Only the card brand, last 4 digits and expiry are kept, in
          this browser.
        </p>
      </form>

      <Modal open={added} onClose={() => setAdded(false)} title="Card Added">
        <div className="mt-6 flex flex-col items-center text-center">
          <BadgeCheck aria-hidden="true" className="size-24 fill-white text-brand" strokeWidth={1.25} />
          <p className="mt-5 text-white/75">
            Your card is saved. You can choose it when you withdraw from your wallet.
          </p>
          <Link
            to={PATHS.wallet}
            className="mt-8 flex h-13 w-full items-center justify-center rounded-xl bg-brand font-medium transition-colors duration-200 hover:bg-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            Go To My Wallet
          </Link>
          <Link to={PATHS.paymentMethods} className="mt-4 rounded-sm text-sm text-brand-light hover:text-white">
            View my cards
          </Link>
        </div>
      </Modal>
    </PageShell>
  )
}
