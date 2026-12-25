import { useState } from 'react'
import Modal from '../ui/Modal'
import SubmitButton from '../ui/SubmitButton'
import ImageUploads from './ImageUploads'

/** Report a problem with a return to the Cartora team. */
export default function ReportModal({ open, onClose, onSubmit, text = 'Your report goes to the Cartora team.' }) {
  const [images, setImages] = useState([])
  const [reason, setReason] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = (event) => {
    event.preventDefault()
    if (!reason.trim()) return setError('Write your reason.')
    onSubmit({ images, reason: reason.trim() })
    setImages([])
    setReason('')
    onClose()
  }

  return (
    <Modal open={open} onClose={onClose} title="Report">
      <p className="mt-2 text-center text-sm text-white/70">{text}</p>
      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
        <ImageUploads label="Upload Images (optional)" value={images} onChange={setImages} />
        <div>
          <label htmlFor="report-reason" className="mb-2 block text-sm">Reason</label>
          <textarea
            id="report-reason"
            rows={4}
            value={reason}
            aria-invalid={Boolean(error)}
            onChange={(event) => {
              setReason(event.target.value)
              setError('')
            }}
            placeholder="Write your reason"
            className="w-full resize-y rounded-lg border border-white/30 bg-black/40 px-4 py-3 text-sm outline-none placeholder:text-white/35 focus:border-brand-light"
          />
          {error && <p role="alert" className="mt-2 text-sm text-danger">{error}</p>}
        </div>
        <SubmitButton>Submit</SubmitButton>
      </form>
    </Modal>
  )
}
