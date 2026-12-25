import { Star } from 'lucide-react'

const STARS = [1, 2, 3, 4, 5]

/** Five stars that work as a radio group. */
export default function StarRating({ name, label, value, onChange }) {
  return (
    <fieldset>
      <legend className="sr-only">{label}</legend>
      <div className="flex justify-center gap-2">
        {STARS.map((star) => (
          <label key={star} className="cursor-pointer rounded-sm has-focus-visible:outline-2 has-focus-visible:outline-brand">
            <input
              type="radio"
              name={name}
              value={star}
              checked={value === star}
              onChange={() => onChange(star)}
              className="sr-only"
            />
            <Star
              aria-hidden="true"
              strokeWidth={0}
              className={`size-8 transition-colors duration-150 ${star <= value ? 'fill-amber-400' : 'fill-white/35 hover:fill-amber-200'}`}
            />
            <span className="sr-only">{star} {star === 1 ? 'star' : 'stars'}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
