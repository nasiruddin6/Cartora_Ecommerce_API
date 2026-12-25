import { useState } from 'react'
import Modal from '../ui/Modal'
import SubmitButton from '../ui/SubmitButton'

const MIN_LENGTH = 10
const MAX_LENGTH = 500

/** Asks for a written reason, for example before declining a return or a request. */
export default function ReasonModal({ open, onClose, title = 'Reason', text, submitLabel = 'Send', onSubmit }) {
  const [reason, setReason] = useState('')
  const [error, setError] = useState('')

  const close = () => {
    setReason('')
    setError('')
    onClose()
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const value = reason.trim()
    if (value.length < MIN_LENGTH) return setError(`Write at least ${MIN_LENGTH} characters so the customer understands.`)
    onSubmit(value)
    close()
  }

  return (
    <Modal open={open} onClose={close} title={title}>
      {text && <p className="mt-3 text-center text-sm text-brand-light">{text}</p>}
      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
        <div>
          <label htmlFor="reason-text" className="sr-only">Reason</label>
          <textarea
            id="reason-text"
            rows={5}
            maxLength={MAX_LENGTH}
            value={reason}
            onChange={(event) => {
              setReason(event.target.value)
              setError('')
            }}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'reason-error' : undefined}
            placeholder="Write your reason"
            className="w-full resize-y rounded-lg border border-white/30 bg-black/40 px-4 py-3 text-sm outline-none placeholder:text-white/40 focus:border-brand-light"
          />
          {error && <p id="reason-error" className="mt-2 text-sm text-danger">{error}</p>}
        </div>
        <SubmitButton>{submitLabel}</SubmitButton>
      </form>
    </Modal>
  )
}
