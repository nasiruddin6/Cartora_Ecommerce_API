import { useId } from 'react'

export default function TextField({ label, icon: Icon, error, trailing, ...inputProps }) {
  const id = useId()
  const errorId = `${id}-error`

  return (
    <div>
      <label htmlFor={id} className="mb-2.5 block text-sm sm:text-base">
        {label}
      </label>
      <div
        className={`flex h-14 items-center gap-3 rounded-2xl border bg-field px-4 transition-colors duration-200 focus-within:border-brand sm:h-16 sm:px-6 ${
          error ? 'border-danger' : 'border-transparent'
        }`}
      >
        {Icon && <Icon aria-hidden="true" className="size-5 shrink-0 text-accent" strokeWidth={1.75} />}
        <input
          id={id}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className="h-full min-w-0 flex-1 bg-transparent text-base text-white outline-none placeholder:text-muted"
          {...inputProps}
        />
        {trailing}
      </div>
      {error && (
        <p id={errorId} className="mt-2 text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  )
}
