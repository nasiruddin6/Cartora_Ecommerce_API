/** Size chips that work as a radio group. */
export default function SizePicker({ sizes, value, onChange, error }) {
  return (
    <fieldset aria-describedby={error ? 'size-error' : undefined}>
      <legend className="mb-3 font-heading text-xl font-semibold lg:text-2xl">Select Size</legend>
      <div className="flex flex-wrap gap-2.5">
        {sizes.map((size) => (
          <label key={size} className="cursor-pointer">
            <input
              type="radio"
              name="size"
              value={size}
              checked={value === size}
              onChange={() => onChange(size)}
              className="peer sr-only"
            />
            <span className="inline-flex h-10 min-w-12 items-center justify-center rounded-lg border border-white/25 bg-white/5 px-3 text-sm transition-colors duration-200 peer-checked:border-transparent peer-checked:bg-linear-to-r peer-checked:from-brand-blue peer-checked:to-brand peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand hover:border-brand-light">
              {size}
            </span>
          </label>
        ))}
      </div>
      {error && (
        <p id="size-error" className="mt-2 text-sm text-danger">
          {error}
        </p>
      )}
    </fieldset>
  )
}
