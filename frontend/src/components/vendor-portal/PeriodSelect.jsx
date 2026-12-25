import { CalendarRange, ChevronDown } from 'lucide-react'
import { PERIODS } from '../../data/vendorAnalytics'

/** All time, last 30 days or last 7 days. */
export default function PeriodSelect({ value, onChange }) {
  return (
    <div className="relative">
      <CalendarRange aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-brand-light" />
      <select
        aria-label="Time period"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-10 cursor-pointer appearance-none rounded-lg border border-brand-light/70 bg-transparent pr-9 pl-9 text-sm outline-none focus:border-brand-light *:bg-field"
      >
        <option value="">All time</option>
        {PERIODS.map(([period, label]) => <option key={period} value={period}>{label}</option>)}
      </select>
      <ChevronDown aria-hidden="true" className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2" />
    </div>
  )
}
