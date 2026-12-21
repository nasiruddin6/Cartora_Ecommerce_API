import { Minus, Plus } from 'lucide-react'

const buttonStyle =
  'inline-flex size-9 cursor-pointer items-center justify-center rounded-full bg-white/10 transition-colors duration-200 hover:bg-brand focus-visible:outline-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:bg-white/5 disabled:text-white/30'

export default function QuantityStepper({ name, value, max, onChange }) {
  return (
    <div
      role="group"
      aria-label={`Quantity of ${name}`}
      className="inline-flex items-center rounded-full bg-[#333138] p-1.5"
    >
      <button
        type="button"
        onClick={() => onChange(value - 1)}
        disabled={value <= 1}
        aria-label="Decrease quantity"
        className={buttonStyle}
      >
        <Minus aria-hidden="true" className="size-4" />
      </button>
      <span aria-live="polite" className="w-10 text-center tabular-nums">
        {value}
      </span>
      <button
        type="button"
        onClick={() => onChange(value + 1)}
        disabled={value >= max}
        aria-label="Increase quantity"
        className={buttonStyle}
      >
        <Plus aria-hidden="true" className="size-4" />
      </button>
    </div>
  )
}
