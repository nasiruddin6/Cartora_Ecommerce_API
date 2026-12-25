import { Check } from 'lucide-react'
import { CATEGORIES } from '../../data/categories'

/** One or more categories the showroom sells. */
export default function CategoryPicker({ value, onChange, error }) {
  const toggle = (slug) =>
    onChange(value.includes(slug) ? value.filter((item) => item !== slug) : CATEGORIES.map((c) => c.slug).filter((item) => item === slug || value.includes(item)))

  return (
    <fieldset aria-describedby={error ? 'categories-error' : undefined}>
      <legend className="mb-2.5 text-sm sm:text-base">Categories</legend>
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map(({ slug, label }) => {
          const on = value.includes(slug)
          return (
            <button
              key={slug}
              type="button"
              name={slug === CATEGORIES[0].slug ? 'categories' : undefined}
              aria-pressed={on}
              onClick={() => toggle(slug)}
              className={`inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 text-sm transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
                on ? 'border-brand-light bg-brand/30' : 'border-white/25 text-white/65 hover:border-white/60'
              }`}
            >
              {on && <Check aria-hidden="true" className="size-3.5" />}
              {label}
            </button>
          )
        })}
      </div>
      {error && <p id="categories-error" className="mt-2 text-sm text-danger">{error}</p>}
    </fieldset>
  )
}
