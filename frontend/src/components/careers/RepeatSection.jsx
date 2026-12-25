import { useId } from 'react'
import { ChevronDown, Plus, Trash2 } from 'lucide-react'
import TextField from '../ui/TextField'
import { MAX_ENTRIES, newEntry } from './applicationForm'

const controlStyle = (error) =>
  `w-full rounded-2xl border bg-field px-4 outline-none transition-colors duration-200 placeholder:text-muted focus:border-brand sm:px-6 ${error ? 'border-danger' : 'border-transparent'}`

function Field({ field, id, value, error, onChange }) {
  const errorId = `${id}-error`
  const described = { 'aria-invalid': Boolean(error), 'aria-describedby': error ? errorId : undefined }
  const message = error && <p id={errorId} className="mt-1.5 text-sm text-danger">{error}</p>

  if (field.type === 'checkbox') {
    return (
      <label className="flex cursor-pointer items-center gap-2.5 text-sm">
        <input type="checkbox" name={id} checked={value} onChange={(event) => onChange(event.target.checked)} className="size-4 cursor-pointer accent-brand" />
        {field.label}
      </label>
    )
  }

  if (field.type === 'textarea' || field.type === 'select') {
    return (
      <div>
        <label htmlFor={id} className="mb-2.5 block text-sm sm:text-base">{field.label}</label>
        {field.type === 'textarea' ? (
          <textarea id={id} name={id} rows={3} value={value} onChange={(event) => onChange(event.target.value)} placeholder="Type here" {...described} className={`${controlStyle(error)} resize-y py-3`} />
        ) : (
          <div className="relative">
            <select id={id} name={id} value={value} onChange={(event) => onChange(event.target.value)} {...described} className={`${controlStyle(error)} h-14 cursor-pointer appearance-none pr-10 sm:h-16`}>
              <option value="">Select</option>
              {field.options.map((option) => <option key={option} value={option}>{option}</option>)}
            </select>
            <ChevronDown aria-hidden="true" className="pointer-events-none absolute top-1/2 right-4 size-5 -translate-y-1/2 text-white/70" />
          </div>
        )}
        {message}
      </div>
    )
  }

  return (
    <TextField
      label={field.label}
      name={id}
      type={field.type ?? 'text'}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder={field.type === 'month' ? 'YYYY-MM' : field.type === 'tel' ? '+880 1712 345678' : 'Type here'}
      error={error}
    />
  )
}

/** A list of entries (jobs, schools, skills…) the applicant can add to and delete from. */
export default function RepeatSection({ section, entries, errors, onChange }) {
  const baseId = useId()
  const min = section.min ?? 0

  // Editing clears that field's error. Adding or deleting shifts the numbering, so the parent clears them all.
  const update = (index, name, value) =>
    onChange(
      entries.map((entry, at) => (at === index ? { ...entry, [name]: value } : entry)),
      `${section.id}.${index}.${name}`,
    )

  return (
    <section aria-labelledby={`${baseId}-title`} className="border-t border-white/20 pt-8">
      <h2 id={`${baseId}-title`} className="font-heading text-[28px] font-medium">{section.title}</h2>
      {entries.length === 0 && <p className="mt-3 text-sm text-white/55">{section.empty}</p>}
      <div className="space-y-8">
        {entries.map((entry, index) => {
          const fields = section.fields.filter((field) => !field.hiddenWhen?.(entry))
          return (
            <fieldset key={entry.key} className="mt-5 space-y-5">
              <div className="flex items-center justify-between gap-3">
                <legend className="float-left text-lg font-medium">{section.item} {index + 1}</legend>
                {entries.length > min && (
                  <button
                    type="button"
                    onClick={() => onChange(entries.filter(({ key }) => key !== entry.key))}
                    aria-label={`Delete ${section.item} ${index + 1}`}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2 py-1 text-sm transition-colors duration-200 hover:text-danger focus-visible:outline-2 focus-visible:outline-brand"
                  >
                    <Trash2 aria-hidden="true" className="size-4 text-danger" />
                    Delete
                  </button>
                )}
              </div>
              <div className="clear-both grid gap-5 sm:grid-cols-2 sm:gap-x-3">
                {fields.map((field) => (
                  <div key={field.name} className={field.half && !(field.name === 'from' && entry.current) ? '' : 'sm:col-span-2'}>
                    <Field
                      field={field}
                      id={`${section.id}.${index}.${field.name}`}
                      value={entry[field.name]}
                      error={errors[`${section.id}.${index}.${field.name}`]}
                      onChange={(value) => update(index, field.name, value)}
                    />
                  </div>
                ))}
              </div>
            </fieldset>
          )
        })}
      </div>
      {entries.length < MAX_ENTRIES && (
        <button
          type="button"
          onClick={() => onChange([...entries, newEntry(section)])}
          className="mt-5 inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md bg-accent px-4 text-xs font-medium transition-colors duration-200 hover:bg-accent-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          <Plus aria-hidden="true" className="size-4" />
          {entries.length === 0 ? `Add ${section.item}` : 'Add another'}
        </button>
      )}
    </section>
  )
}
