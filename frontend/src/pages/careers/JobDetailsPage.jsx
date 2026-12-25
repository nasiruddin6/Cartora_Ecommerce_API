import { CalendarClock } from 'lucide-react'
import { generatePath, Link, useParams } from 'react-router'
import JobCard from '../../components/careers/JobCard'
import JobMeta from '../../components/careers/JobMeta'
import PageShell from '../../components/layout/PageShell'
import BackButton from '../../components/ui/BackButton'
import { formatSalary, getJob, getSimilarJobs, isOpen } from '../../data/careers'
import { PATHS } from '../../routes/paths'
import { formatEventDate } from '../../utils/dates'
import MessagePage from '../MessagePage'

function Section({ title, children }) {
  return (
    <section>
      <h2 className="font-heading text-2xl font-semibold lg:text-[28px]">{title}</h2>
      <div className="mt-2 text-white/75">{children}</div>
    </section>
  )
}

const BulletList = ({ items }) => (
  <ul className="list-disc space-y-1 pl-5 marker:text-brand-light">
    {items.map((item) => <li key={item}>{item}</li>)}
  </ul>
)

export default function JobDetailsPage() {
  const { slug } = useParams()
  const job = getJob(slug)

  if (!job) return <MessagePage title="Job not found" text="This role does not exist or was removed." />

  const open = isOpen(job)
  const similar = getSimilarJobs(job)

  return (
    <PageShell>
      <div className="mb-6">
        <BackButton fallback={PATHS.careers} />
      </div>
      <section className="relative overflow-hidden rounded-2xl border border-white/10 p-6 sm:p-8 lg:p-10">
        <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(120deg,#1e1b4b,#4c1d95_60%,#7e22ce)]" />
        <div aria-hidden="true" className="absolute -right-16 -bottom-20 size-64 rounded-full bg-brand-blue/30 blur-3xl" />
        <div className="relative flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm text-[#d2b0ff]">{job.team}</p>
            <h1 className="mt-1 font-heading text-3xl font-semibold lg:text-5xl">{job.title}</h1>
            <JobMeta job={job} salary={false} className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 space-y-0 text-sm text-white/85" />
          </div>
          {open ? (
            <Link
              to={generatePath(PATHS.jobApply, { slug })}
              className="inline-flex h-12 shrink-0 items-center justify-center rounded-xl bg-brand px-10 font-medium transition-colors duration-200 hover:bg-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              Apply Now
            </Link>
          ) : (
            <p className="shrink-0 rounded-xl bg-black/30 px-5 py-3 text-sm">Applications closed</p>
          )}
        </div>
      </section>

      <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-12">
        <div className="space-y-8">
          <Section title="Position Overview">
            <p className="leading-relaxed">{job.overview}</p>
          </Section>
          <Section title="Key Responsibilities">
            <BulletList items={job.responsibilities} />
          </Section>
          <Section title="Qualifications & Requirements">
            <BulletList items={job.requirements} />
          </Section>
          <div className="grid gap-8 sm:grid-cols-2">
            <Section title="Salary">
              <p>{formatSalary(job.salary)}</p>
            </Section>
            <Section title="Application Deadline">
              <p className="flex items-center gap-2">
                <CalendarClock aria-hidden="true" className="size-4 text-brand-light" />
                {formatEventDate(job.deadline)}
                {!open && <span className="text-white/50">(closed)</span>}
              </p>
            </Section>
          </div>
          <p className="text-xs text-white/50">This is a sample opening until the careers page is connected.</p>
        </div>
        {similar.length > 0 && (
          <aside aria-labelledby="similar-heading">
            <h2 id="similar-heading" className="font-heading text-2xl font-semibold lg:text-[28px]">See Similar Jobs</h2>
            <ul className="mt-4 space-y-4">
              {similar.map((other) => (
                <li key={other.slug}>
                  <JobCard job={other} headingLevel="h3" />
                </li>
              ))}
            </ul>
          </aside>
        )}
      </div>
    </PageShell>
  )
}
