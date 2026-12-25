import { Briefcase, Building2, MapPin, Wallet } from 'lucide-react'
import { formatSalary } from '../../data/careers'

/** Location, salary and workplace lines of a job. */
export default function JobMeta({ job, salary = true, className = 'text-sm text-white/75' }) {
  const lines = [
    [MapPin, `${job.city}, ${job.country}`],
    salary && [Wallet, formatSalary(job.salary)],
    [Building2, job.workplace],
    [Briefcase, job.type],
  ].filter(Boolean)

  return (
    <ul className={`space-y-1.5 ${className}`}>
      {lines.map(([Icon, text]) => (
        <li key={text} className="flex items-center gap-2">
          <Icon aria-hidden="true" className="size-4 shrink-0 text-brand-light" />
          {text}
        </li>
      ))}
    </ul>
  )
}
