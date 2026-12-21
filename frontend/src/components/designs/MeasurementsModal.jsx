import { useId, useState } from 'react'
import { Ruler } from 'lucide-react'
import { MEASUREMENTS } from '../../data/measurements'
import Modal from '../ui/Modal'
import SubmitButton from '../ui/SubmitButton'

const MAX_INCHES = 120

const checkValue = (value) => {
  if (!value.trim()) return ''
  const number = Number(value)
  return number > 0 && number <= MAX_INCHES ? '' : `Enter a number from 1 to ${MAX_INCHES}.`
}

/** Measurement form for one garment type. Saves only the fields that were filled in. */
export default function MeasurementsModal({ open, onClose, type, vendorName, initial, onSave }) {
  const { label, fields } = MEASUREMENTS[type]
  const formId = useId()
  const [values, setValues] = useState(initial?.values ?? {})
  const [notes, setNotes] = useState(initial?.notes ?? '')
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')

  const handleSubmit = (event) => {
    event.preventDefault()
    const nextErrors = Object.fromEntries(
      fields.map((field) => [field, checkValue(values[field] ?? '')]).filter(([, error]) => error),
    )
    setErrors(nextErrors)
    const filled = Object.fromEntries(
      fields.filter((field) => values[field]?.trim()).map((field) => [field, values[field].trim()]),
    )
    if (Object.keys(nextErrors).length > 0) return
    if (Object.keys(filled).length === 0) return setFormError('Fill in at least one measurement.')
    onSave({ values: filled, notes: notes.trim() })
    onClose()
  }

  return (
    <Modal open={open} onClose={onClose} title="Send Measurements">
      <p className="mt-1 text-center text-sm text-white/60">To {vendorName}</p>
      <p className="mt-4 text-center text-sm text-white/70">
        Provide your measurements in inches. Fill in only the measurements you know.
      </p>
      <form id={formId} onSubmit={handleSubmit} noValidate className="mt-6">
        <h3 className="flex items-center gap-2 font-heading text-2xl font-semibold">
          <Ruler aria-hidden="true" className="size-5 text-brand-light" />
          {label} Measurements
        </h3>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {fields.map((field) => (
            <div key={field}>
              <label htmlFor={`${formId}-${field}`} className="mb-2 block text-sm">
                {field} <span className="text-white/50">(inches)</span>
              </label>
              <input
                id={`${formId}-${field}`}
                inputMode="decimal"
                placeholder="e.g., 38"
                value={values[field] ?? ''}
                aria-invalid={Boolean(errors[field])}
                aria-describedby={errors[field] ? `${formId}-${field}-error` : undefined}
                onChange={(event) => {
                  setValues((current) => ({ ...current, [field]: event.target.value }))
                  setErrors((current) => ({ ...current, [field]: '' }))
                  setFormError('')
                }}
                className={`h-12 w-full rounded-lg border bg-field px-4 outline-none placeholder:text-white/35 focus:border-brand-light ${
                  errors[field] ? 'border-danger' : 'border-white/30'
                }`}
              />
              {errors[field] && (
                <p id={`${formId}-${field}-error`} className="mt-1.5 text-sm text-danger">
                  {errors[field]}
                </p>
              )}
            </div>
          ))}
        </div>
        <label htmlFor={`${formId}-notes`} className="mt-5 mb-2 block text-sm">
          Additional Notes (Optional)
        </label>
        <textarea
          id={`${formId}-notes`}
          rows={3}
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          placeholder="Any specific requirements or preferences..."
          className="w-full resize-y rounded-lg border border-white/30 bg-field px-4 py-3 outline-none placeholder:text-white/35 focus:border-brand-light"
        />
        {formError && <p role="alert" className="mt-3 text-sm text-danger">{formError}</p>}
        <SubmitButton className="mt-6">Save</SubmitButton>
      </form>
    </Modal>
  )
}
