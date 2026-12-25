import { useState } from 'react'
import Modal from '../ui/Modal'
import SubmitButton from '../ui/SubmitButton'
import ShowroomHours from '../vendor-signup/ShowroomHours'
import { hoursError } from './showroomForm'

function HoursForm({ initial, onSave, onClose }) {
  const [hours, setHours] = useState(initial)
  const [errors, setErrors] = useState({})
  const [error, setError] = useState('')

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        const found = hoursError(hours)
        setErrors(found ?? {})
        if (found) return
        if (onSave(hours)) onClose()
        else setError('This browser has no room left to save it.')
      }}
      className="mt-6 space-y-6 overflow-y-auto px-1 text-left"
    >
      <ShowroomHours hours={hours} onChange={(next) => { setHours(next); setErrors({}) }} errors={errors} />
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
      <SubmitButton>Update</SubmitButton>
    </form>
  )
}

export default function HoursModal({ open, onClose, hours, onSave }) {
  return (
    <Modal open={open} onClose={onClose} title="Showroom Hours" className="m-auto max-h-[92dvh] overflow-hidden">
      {open && <HoursForm initial={hours} onSave={onSave} onClose={onClose} />}
    </Modal>
  )
}
