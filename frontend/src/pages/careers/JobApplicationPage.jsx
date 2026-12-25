import { useState } from 'react'
import { MapPin, Phone, UserRound } from 'lucide-react'
import { generatePath, Navigate, useParams } from 'react-router'
import { emptyApplication, MOTIVATION_MAX, SECTIONS, validateApplication } from '../../components/careers/applicationForm'
import CvUpload from '../../components/careers/CvUpload'
import RepeatSection from '../../components/careers/RepeatSection'
import PageIntro from '../../components/layout/PageIntro'
import PageShell from '../../components/layout/PageShell'
import SubmitButton from '../../components/ui/SubmitButton'
import TextField from '../../components/ui/TextField'
import { getJob, isOpen } from '../../data/careers'
import { PATHS } from '../../routes/paths'
import MessagePage from '../MessagePage'

export default function JobApplicationPage() {
  const { slug } = useParams()
  const job = getJob(slug)
  const [form, setForm] = useState(emptyApplication)
  const [errors, setErrors] = useState({})
  const [checked, setChecked] = useState(false)

  if (!job) return <MessagePage title="Job not found" text="This role does not exist or was removed." />
  if (!isOpen(job)) return <Navigate to={generatePath(PATHS.job, { slug })} replace />

  const setValue = (name, value) => {
    setForm((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: '' }))
    setChecked(false)
  }

  const setSection = (id, entries, clearKey) => {
    setForm((current) => ({ ...current, [id]: entries }))
    setErrors((current) =>
      Object.fromEntries(
        Object.entries(current).filter(([key]) => (clearKey ? key !== clearKey : !key.startsWith(`${id}.`))),
      ),
    )
    setChecked(false)
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const nextErrors = validateApplication(form)
    setErrors(nextErrors)
    const [first] = Object.keys(nextErrors)
    if (first) {
      event.currentTarget.elements[first]?.focus()
      return
    }
    // TODO: send the application and CV to the careers API.
    setChecked(true)
  }

  const text = (name) => ({
    name,
    value: form[name],
    error: errors[name],
    onChange: (event) => setValue(name, event.target.value),
  })

  return (
    <PageShell>
      <PageIntro
        backTo={generatePath(PATHS.job, { slug })}
        title="Submit Your Application"
        text={`Applying for ${job.title} · ${job.city}, ${job.country}`}
      />
      <form onSubmit={handleSubmit} noValidate className="mx-auto max-w-150 space-y-8">
        <section aria-labelledby="personal-title" className="space-y-5">
          <h2 id="personal-title" className="font-heading text-[28px] font-medium">Personal Info</h2>
          <TextField label="Full Name" icon={UserRound} autoComplete="name" placeholder="Type here" {...text('fullName')} />
          <TextField label="Phone Number" icon={Phone} type="tel" autoComplete="tel" placeholder="+880 1712 345678" {...text('phone')} />
          <TextField label="Current Location" icon={MapPin} autoComplete="address-level2" placeholder="City, country" {...text('location')} />
          <CvUpload value={form.cv} onChange={(value) => setValue('cv', value)} error={errors.cv} />
          <div>
            <label htmlFor="motivation" className="mb-2.5 block text-sm sm:text-base">Tell us why you want to join our team</label>
            <textarea
              id="motivation"
              name="motivation"
              rows={5}
              value={form.motivation}
              onChange={(event) => setValue('motivation', event.target.value)}
              aria-invalid={Boolean(errors.motivation)}
              aria-describedby="motivation-count"
              placeholder="Type here"
              className={`w-full resize-y rounded-2xl border bg-field px-4 py-3 outline-none placeholder:text-muted focus:border-brand sm:px-6 ${errors.motivation ? 'border-danger' : 'border-transparent'}`}
            />
            <p id="motivation-count" className={`mt-1 text-right text-xs ${form.motivation.length > MOTIVATION_MAX ? 'text-danger' : 'text-white/45'}`}>
              {form.motivation.length}/{MOTIVATION_MAX}
            </p>
            {errors.motivation && <p className="text-sm text-danger">{errors.motivation}</p>}
          </div>
        </section>

        {SECTIONS.map((section) => (
          <RepeatSection
            key={section.id}
            section={section}
            entries={form[section.id]}
            errors={errors}
            onChange={(entries, clearKey) => setSection(section.id, entries, clearKey)}
          />
        ))}

        <div className="border-t border-white/20 pt-8">
          <label className="flex cursor-pointer items-center justify-center gap-2.5 text-sm">
            <input
              type="checkbox"
              name="confirmed"
              checked={form.confirmed}
              onChange={(event) => setValue('confirmed', event.target.checked)}
              aria-invalid={Boolean(errors.confirmed)}
              aria-describedby={errors.confirmed ? 'confirmed-error' : undefined}
              className="size-4 cursor-pointer accent-brand"
            />
            I confirm the information provided is accurate.
          </label>
          {errors.confirmed && <p id="confirmed-error" className="mt-1.5 text-center text-sm text-danger">{errors.confirmed}</p>}
        </div>
        <div>
          <SubmitButton>Submit Application</SubmitButton>
          <p aria-live="polite" className="mt-3 min-h-6 text-center text-sm text-white/75">
            {checked &&
              'Your application is complete, but it was not sent: online applications are not connected yet. Nothing has left this device.'}
          </p>
        </div>
      </form>
    </PageShell>
  )
}
