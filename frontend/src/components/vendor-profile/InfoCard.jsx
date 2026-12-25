import { Pencil } from 'lucide-react'
import { editButton, vendorCard } from '../vendor-portal/styles'

/** A titled card of label and value rows, with an Edit button when `onEdit` is given. */
export default function InfoCard({ title, onEdit, editLabel, rows }) {
  return (
    <section aria-label={title} className={`${vendorCard} p-5 sm:p-7`}>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-lg font-medium">{title}</h2>
        {onEdit && (
          <button type="button" onClick={onEdit} aria-label={editLabel} className={editButton}>
            <Pencil aria-hidden="true" className="size-4" />
            Edit
          </button>
        )}
      </div>
      <dl className="space-y-4 sm:pl-4">
        {rows.map(([term, value]) => (
          <div key={term} className="grid gap-1 sm:grid-cols-[13rem_minmax(0,1fr)] sm:gap-4">
            <dt className="text-sm font-semibold">{term}</dt>
            <dd className={`text-sm break-words whitespace-pre-line ${value ? 'text-white/70' : 'text-white/40 italic'}`}>{value || 'Not added yet'}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
