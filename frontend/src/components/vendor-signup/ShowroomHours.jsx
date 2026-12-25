import { ChevronDown } from 'lucide-react'
import { DAYS, formatTime, TIMES } from './hours'

function TimeSelect({ label, value, onChange, invalid }) {
  return (
    <div className="relative">
      <select
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={invalid}
        className={`h-10 w-full cursor-pointer appearance-none rounded-lg border bg-field pr-8 pl-3 text-sm outline-none focus:border-brand ${invalid ? 'border-danger' : 'border-transparent'}`}
      >
        {TIMES.map((time) => <option key={time} value={time}>{formatTime(time)}</option>)}
      </select>
      <ChevronDown aria-hidden="true" className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-white/60" />
    </div>
  )
}

/** Open or closed for each day, with opening and closing times. */
export default function ShowroomHours({ hours, onChange, errors }) {
  const update = (day, change) => onChange({ ...hours, [day]: { ...hours[day], ...change } })

  return (
    <fieldset aria-describedby={errors.all ? 'hours-error' : undefined}>
      <legend className="mb-3 text-sm sm:text-base">Showroom Hours</legend>
      <ul className="space-y-3">
        {DAYS.map((day) => {
          const { open, opens, closes } = hours[day]
          return (
            <li key={day}>
              <div className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-2 sm:grid-cols-[150px_1fr]">
                <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium">
                  <input
                    type="checkbox"
                    checked={open}
                    onChange={(event) => update(day, { open: event.target.checked })}
                    className="size-4 cursor-pointer accent-brand"
                  />
                  {day}
                </label>
                {open ? (
                  <div className="col-span-2 grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:col-span-1">
                    <TimeSelect label={`${day} opens`} value={opens} onChange={(value) => update(day, { opens: value })} invalid={Boolean(errors[day])} />
                    <span className="text-xs text-white/50">to</span>
                    <TimeSelect label={`${day} closes`} value={closes} onChange={(value) => update(day, { closes: value })} invalid={Boolean(errors[day])} />
                  </div>
                ) : (
                  <span className="justify-self-end text-sm text-white/45 sm:justify-self-start">Closed</span>
                )}
              </div>
              {errors[day] && <p className="mt-1 text-sm text-danger">{errors[day]}</p>}
            </li>
          )
        })}
      </ul>
      {errors.all && <p id="hours-error" className="mt-2 text-sm text-danger">{errors.all}</p>}
    </fieldset>
  )
}
