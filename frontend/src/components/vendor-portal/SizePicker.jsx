import { Check } from 'lucide-react'
import FormField from '../ui/FormField'
import { getSizes } from '../../data/sizes'
import { SIZE_CHART_OPTIONS } from '../../data/vendorProducts'

/** Size chart, then the sizes of it the vendor offers. */
export default function SizePicker({ sizeKind, sizes, onChange, error }) {
  const chartSizes = getSizes(sizeKind)

  const toggle = (size) =>
    onChange({
      sizeKind,
      // Keep the chart's order whatever order the sizes are picked in.
      sizes: sizes.includes(size) ? sizes.filter((item) => item !== size) : chartSizes.filter((item) => item === size || sizes.includes(item)),
    })

  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <FormField
        label="Available Sizes"
        name="sizeKind"
        value={sizeKind}
        onChange={(event) => onChange({ sizeKind: event.target.value, sizes: getSizes(event.target.value) })}
        options={SIZE_CHART_OPTIONS}
        placeholder="No sizes (one size)"
      />
      <fieldset aria-describedby={error ? 'sizes-error' : undefined}>
        <legend className="mb-2 block text-sm">Sizes offered</legend>
        {sizeKind ? (
          <div className="flex flex-wrap gap-2">
            {chartSizes.map((size) => {
              const on = sizes.includes(size)
              return (
                <button
                  key={size}
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggle(size)}
                  className={`inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md border px-3 text-sm transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
                    on ? 'border-brand-light bg-brand/30' : 'border-white/30 text-white/60 hover:border-white/60'
                  }`}
                >
                  {on && <Check aria-hidden="true" className="size-3.5" />}
                  {size}
                </button>
              )
            })}
          </div>
        ) : (
          <p className="flex h-12 items-center text-sm text-white/55">Choose a size chart to pick sizes.</p>
        )}
        {error && <p id="sizes-error" className="mt-2 text-sm text-danger">{error}</p>}
      </fieldset>
    </div>
  )
}
