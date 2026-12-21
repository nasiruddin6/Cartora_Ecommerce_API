const ROLES = [
  { value: 'customer', label: 'Customer', hint: 'Shop for design' },
  { value: 'vendor', label: 'Vendor', hint: 'Sell your design' },
]

export default function RoleSelector({ value, onChange }) {
  return (
    <fieldset>
      <legend className="mb-2.5 text-sm sm:text-base">I am a ...</legend>
      <div className="grid grid-cols-2 gap-4 sm:gap-11">
        {ROLES.map((role) => (
          <label
            key={role.value}
            className={`flex h-16 cursor-pointer flex-col items-center justify-center rounded-2xl transition-colors duration-200 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand ${
              value === role.value
                ? 'gradient-outline bg-[#221728]'
                : 'border border-[#505052] bg-field hover:border-muted'
            }`}
          >
            <input
              type="radio"
              name="role"
              value={role.value}
              checked={value === role.value}
              onChange={() => onChange(role.value)}
              className="sr-only"
            />
            <span className="text-base font-medium text-white/80 sm:text-lg">{role.label}</span>
            <span className="text-xs text-muted">{role.hint}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
