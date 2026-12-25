import { useState } from 'react'
import { DollarSign } from 'lucide-react'
import Modal from '../ui/Modal'
import SubmitButton from '../ui/SubmitButton'
import TextField from '../ui/TextField'

const MAX_PRICE = 10_000

/** Accepting a custom request means sending the customer a price for it. */
export default function QuoteModal({ open, onClose, request, onSubmit }) {
  const [price, setPrice] = useState('')
  const [error, setError] = useState('')

  const close = () => {
    setPrice('')
    setError('')
    onClose()
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const amount = Number(price)
    if (!price.trim() || !Number.isFinite(amount) || amount <= 0) return setError('Enter a price above $0.')
    if (amount > MAX_PRICE) return setError(`Enter a price up to $${MAX_PRICE.toLocaleString('en')}.`)
    if (!/^\d+(\.\d{1,2})?$/.test(price.trim())) return setError('Use at most two decimal places.')
    onSubmit(Math.round(amount * 100) / 100)
    close()
  }

  return (
    <Modal open={open} onClose={close} title="Accept Request">
      <p className="mt-3 text-center text-sm text-white/70">
        Send {request?.customer.name} a price for {request?.quantity > 1 ? `${request.quantity} pieces` : 'this piece'}. They can order once they see it.
      </p>
      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
        <TextField
          label="Price per piece (USD)"
          icon={DollarSign}
          inputMode="decimal"
          placeholder="0.00"
          value={price}
          onChange={(event) => {
            setPrice(event.target.value)
            setError('')
          }}
          error={error}
        />
        <SubmitButton>Send Price</SubmitButton>
      </form>
    </Modal>
  )
}
