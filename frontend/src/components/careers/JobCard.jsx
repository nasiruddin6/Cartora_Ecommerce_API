import { generatePath, Link } from 'react-router'
import { isOpen } from '../../data/careers'
import { PATHS } from '../../routes/paths'
import JobMeta from './JobMeta'

export default function JobCard({ job, headingLevel: Heading = 'h2' }) {
  const open = isOpen(job)

  return (
    <article className="flex h-full flex-col rounded-xl border border-white/15 bg-card/80 p-5 transition-colors duration-200 hover:border-brand-light">
      <div className="flex items-start justify-between gap-3">
        <Heading className="font-heading text-xl font-semibold lg:text-2xl">{job.title}</Heading>
        <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs ${open ? 'bg-brand/30 text-[#d2b0ff]' : 'bg-white/10 text-white/60'}`}>
          {open ? job.team : 'Closed'}
        </span>
      </div>
      <JobMeta job={job} className="mt-3 text-sm text-white/75" />
      <p className="mt-3 flex-1 text-sm text-white/60">{job.summary}</p>
      <Link
        to={generatePath(PATHS.job, { slug: job.slug })}
        aria-label={`View details: ${job.title}`}
        className="mt-5 inline-flex h-12 items-center justify-center rounded-xl bg-brand font-medium transition-colors duration-200 hover:bg-linear-to-r hover:from-brand-blue hover:to-accent-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      >
        View Details
      </Link>
    </article>
  )
}
