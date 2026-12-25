import { useId } from 'react'
import { ChevronDown } from 'lucide-react'

const controlStyle = (error) =>
  `h-12 w-full rounded-md border bg-transparent px-4 text-base text-white outline-none transition-colors duration-200 placeholder:text-muted focus:border-brand-light disabled:cursor-not-allowed disabled:opacity-50 ${
    error ? 'border-danger' : 'border-white/60'
  }`

/** Outlined text input, or a select when `options` is given (strings, or [value, label] pairs). */
export default function FormField({ label, error, options, placeholder, icon: Icon, ...props }) {
  const id = useId()
  const errorId = `${id}-error`
  const controlProps = {
    id,
    'aria-invalid': Boolean(error),
    'aria-describedby': error ? errorId : undefined,
    ...props,
  }

  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm">
        {label}
      </label>
      <div className="relative">
        {options ? (
          <select {...controlProps} className={`${controlStyle(error)} cursor-pointer appearance-none pr-10 *:bg-field`}>
            <option value="">{placeholder}</option>
            {options.map((option) => {
              const [value, text] = Array.isArray(option) ? option : [option, option]
              return (
                <option key={value} value={value}>
                  {text}
                </option>
              )
            })}
          </select>
        ) : (
          <input
            {...controlProps}
            placeholder={placeholder}
            className={`${controlStyle(error)} ${Icon ? 'pr-11' : ''}`}
          />
        )}
        {options && (
          <ChevronDown aria-hidden="true" className="pointer-events-none absolute top-1/2 right-3 size-5 -translate-y-1/2 text-white/70" />
        )}
        {Icon && (
          <Icon aria-hidden="true" className="pointer-events-none absolute top-1/2 right-3 size-5 -translate-y-1/2 text-white/80" />
        )}
      </div>
      {error && (
        <p id={errorId} className="mt-1.5 text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  )
}
