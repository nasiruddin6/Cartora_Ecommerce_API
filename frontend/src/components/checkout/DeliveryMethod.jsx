const METHODS = [
  { value: 'delivery', label: 'Delivery' },
  { value: 'pickup', label: 'Pick Up' },
]

export default function DeliveryMethod({ value, onChange }) {
  return (
    <fieldset>
      <legend className="sr-only">How would you like to get your order?</legend>
      <div className="flex gap-6 sm:flex-col sm:gap-3">
        {METHODS.map((method) => (
          <label key={method.value} className="flex cursor-pointer items-center gap-2.5 text-white/80">
            <input
              type="radio"
              name="method"
              value={method.value}
              checked={value === method.value}
              onChange={() => onChange(method.value)}
              className="size-4.5 accent-[#c400e0]"
            />
            {method.label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
