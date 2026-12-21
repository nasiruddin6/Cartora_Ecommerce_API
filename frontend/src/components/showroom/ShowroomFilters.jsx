import { ChevronDown } from 'lucide-react'
import { CATEGORIES } from '../../data/categories'
import { CITIES } from '../../data/showrooms'

const CITY_OPTIONS = CITIES.map((city) => ({ value: city, label: city }))
const CATEGORY_OPTIONS = CATEGORIES.map(({ slug, label }) => ({ value: slug, label }))

function FilterSelect({ label, allLabel, options, value, onChange }) {
  return (
    <label className="flex-1 text-sm">
      {label}
      <span className="relative mt-2 block">
        <select
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="h-12 w-full cursor-pointer appearance-none rounded-lg border border-white/15 bg-field pr-10 pl-4 text-base outline-none focus:border-brand"
        >
          <option value="">{allLabel}</option>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-3 size-5 -translate-y-1/2 text-muted"
        />
      </span>
    </label>
  )
}

export default function ShowroomFilters({ id, city, category, onChange }) {
  return (
    <div
      id={id}
      className="mb-6 flex flex-col gap-4 rounded-lg border border-white/15 bg-card p-5 sm:flex-row"
    >
      <FilterSelect
        label="City"
        allLabel="All cities"
        options={CITY_OPTIONS}
        value={city}
        onChange={(value) => onChange('city', value)}
      />
      <FilterSelect
        label="Category"
        allLabel="All categories"
        options={CATEGORY_OPTIONS}
        value={category}
        onChange={(value) => onChange('category', value)}
      />
    </div>
  )
}
