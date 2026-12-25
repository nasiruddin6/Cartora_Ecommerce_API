import { useState } from 'react'
import { CreditCard, Smartphone } from 'lucide-react'
import Modal from '../ui/Modal'

const OPTIONS = [
  { id: 'mobile', label: 'Mobile wallet', icon: Smartphone },
  { id: 'card', label: 'Card', icon: CreditCard },
]

/** Asks how to add money. Adding money is not connected yet, so it says so. */
export default function PaymentMethodModal({ open, onClose }) {
  const [method, setMethod] = useState(null)

  const close = () => {
    setMethod(null)
    onClose()
  }

  // TODO: start the top-up with the payment provider once the payments API is ready.
  return (
    <Modal open={open} onClose={close} title="Choose Payment Method">
      <div className="mt-8 grid grid-cols-2 gap-4">
        {OPTIONS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setMethod(id)}
            aria-pressed={method === id}
            className={`flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 py-5 text-sm font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
              method === id ? 'border-white bg-white text-brand' : 'border-brand bg-brand text-white hover:bg-brand-hover'
            }`}
          >
            <Icon aria-hidden="true" className="size-7" />
            {label}
          </button>
        ))}
      </div>
      <p aria-live="polite" className="mt-6 min-h-10 text-center text-sm text-white/70">
        {method && 'Adding money is not available yet, because payments are not connected.'}
      </p>
    </Modal>
  )
}
