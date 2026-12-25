import { useState } from 'react'
import { ChevronDown, SlidersHorizontal } from 'lucide-react'
import { useSearchParams } from 'react-router'
import JobCard from '../../components/careers/JobCard'
import PageShell from '../../components/layout/PageShell'
import SearchBar from '../../components/ui/SearchBar'
import { isOpen, JOBS } from '../../data/careers'
import { matchesSearch } from '../../utils/search'

const COUNTRIES = [...new Set(JOBS.map(({ country }) => country))].toSorted()
const WORKPLACES = ['On-site', 'Hybrid', 'Remote']

function RadioGroup({ legend, name, options, value, onChange }) {
  return (
    <fieldset>
      <legend className="mb-3 font-medium">{legend}</legend>
      <div className="space-y-2.5">
        {['', ...options].map((option) => (
          <label key={option || 'all'} className="flex cursor-pointer items-center gap-2.5 text-sm text-white/80 hover:text-white">
            <input
              type="radio"
              name={name}
              checked={value === option}
              onChange={() => onChange(option)}
              className="size-4 cursor-pointer accent-brand"
            />
            {option || 'All'}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

export default function CareersPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [filtersOpen, setFiltersOpen] = useState(false)
  const query = searchParams.get('q')?.trim() ?? ''
  const country = COUNTRIES.find((item) => item === searchParams.get('country')) ?? ''
  const workplace = WORKPLACES.find((item) => item === searchParams.get('workplace')) ?? ''

  const setParam = (key, value) => {
    const next = new URLSearchParams(searchParams)
    if (value) next.set(key, value)
    else next.delete(key)
    setSearchParams(next, { replace: true, preventScrollReset: true })
  }

  // Open roles first, closed ones stay visible at the end.
  const jobs = JOBS.filter(
    (job) =>
      (!country || job.country === country) &&
      (!workplace || job.workplace === workplace) &&
      (!query || matchesSearch(query, [job.title, job.team, job.city, job.country, job.type, job.workplace])),
  ).toSorted((a, b) => Number(isOpen(b)) - Number(isOpen(a)))

  return (
    <PageShell>
      <section className="relative -mx-4 overflow-hidden px-4 py-16 text-center sm:-mx-6 sm:px-6 lg:mx-0 lg:rounded-2xl lg:py-24">
        <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(60%_80%_at_50%_0%,#5b21b6_0%,transparent_70%),linear-gradient(135deg,#1e1b4b,#3b0764_55%,#0f0d12)]" />
        <div aria-hidden="true" className="absolute -top-24 -right-20 size-72 rounded-full bg-brand-blue/30 blur-3xl" />
        <div aria-hidden="true" className="absolute -bottom-24 -left-20 size-72 rounded-full bg-accent-light/25 blur-3xl" />
        <div className="relative">
          <p className="text-sm tracking-[0.2em] text-[#d2b0ff] uppercase">Careers at Cartora</p>
          <h1 className="mt-3 font-heading text-4xl font-semibold lg:text-6xl">Build Your Future With Us</h1>
          <p className="mx-auto mt-4 max-w-150 text-white/80">
            Help independent tailors and boutiques reach shoppers everywhere. Find a role that matches your talent.
          </p>
          <div className="mt-8">
            <SearchBar
              key={query}
              label="Search jobs"
              placeholder="Job title, team or city"
              defaultValue={query}
              onSearch={(next) => setParam('q', next)}
            />
          </div>
        </div>
      </section>

      <div className="mt-10 grid gap-8 lg:grid-cols-[220px_1fr] lg:gap-10">
        <aside>
          <button
            type="button"
            onClick={() => setFiltersOpen((open) => !open)}
            aria-expanded={filtersOpen}
            aria-controls="job-filters"
            className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full bg-brand px-5 text-sm font-medium transition-colors duration-200 hover:bg-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand lg:hidden"
          >
            <SlidersHorizontal aria-hidden="true" className="size-4" />
            Filter
            <ChevronDown aria-hidden="true" className={`size-4 transition-transform duration-200 ${filtersOpen ? 'rotate-180' : ''}`} />
          </button>
          <div id="job-filters" className={`mt-5 space-y-7 lg:mt-0 lg:block ${filtersOpen ? 'grid gap-7 sm:grid-cols-2 sm:space-y-0' : 'hidden'}`}>
            <RadioGroup legend="Location" name="country" options={COUNTRIES} value={country} onChange={(value) => setParam('country', value)} />
            <RadioGroup legend="Workplace" name="workplace" options={WORKPLACES} value={workplace} onChange={(value) => setParam('workplace', value)} />
          </div>
        </aside>
        <section aria-labelledby="jobs-heading">
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="jobs-heading" className="font-heading text-[28px] font-medium lg:text-[32px]">
              {query ? `Results for “${query}”` : 'Open Positions'}
            </h2>
            <p aria-live="polite" className="text-sm text-white/60">{jobs.length} {jobs.length === 1 ? 'role' : 'roles'}</p>
          </div>
          {jobs.length === 0 ? (
            <div className="rounded-lg border border-white/15 bg-card px-6 py-14 text-center text-white/70">
              No roles match these filters.{' '}
              <button type="button" onClick={() => setSearchParams({}, { replace: true })} className="cursor-pointer rounded-sm text-brand-light underline hover:text-white focus-visible:outline-2 focus-visible:outline-brand">
                Clear filters
              </button>
            </div>
          ) : (
            <ul className="grid gap-4 md:grid-cols-2 lg:gap-5">
              {jobs.map((job) => (
                <li key={job.slug}>
                  <JobCard job={job} headingLevel="h3" />
                </li>
              ))}
            </ul>
          )}
          <p className="mt-6 text-center text-xs text-white/50">These openings are samples until the careers page is connected.</p>
        </section>
      </div>
    </PageShell>
  )
}
