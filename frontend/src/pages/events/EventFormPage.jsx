import { CalendarDays, Clock, MapPin, Type } from 'lucide-react'
import { generatePath, Navigate, useNavigate, useParams } from 'react-router'
import { accountCard } from '../../components/account/styles'
import PageHeader from '../../components/layout/PageHeader'
import PageShell from '../../components/layout/PageShell'
import SubmitButton from '../../components/ui/SubmitButton'
import TextField from '../../components/ui/TextField'
import { useEvents } from '../../context/eventsContext'
import { DESCRIPTION_MAX, PURCHASE_OPTIONS } from '../../data/events'
import useForm from '../../hooks/useForm'
import { PATHS } from '../../routes/paths'
import { required } from '../../utils/validation'

const today = () => {
  const now = new Date()
  return new Date(now.getTime() - now.getTimezoneOffset() * 60_000).toISOString().slice(0, 10)
}

const futureDate = (value) => {
  if (!value) return 'Event date is required.'
  return value >= today() ? '' : 'Choose today or a later date.'
}

const VALIDATORS = {
  title: required('Title'),
  date: futureDate,
  time: (value) => (value ? '' : 'Time is required.'),
  address: required('Address'),
  description: (value) => (value.length > DESCRIPTION_MAX ? `Use up to ${DESCRIPTION_MAX} characters.` : ''),
}

function EventForm({ id }) {
  const navigate = useNavigate()
  const { getEvent, createEvent, updateEvent } = useEvents()
  const event = id ? getEvent(id) : null

  const { values, setValue, handleSubmit, fieldProps, errors } = useForm({
    initialValues: {
      title: event?.title ?? '',
      date: event?.date ?? '',
      time: event?.time ?? '',
      address: event?.address ?? '',
      purchaseBy: event?.purchaseBy ?? 'creator',
      description: event?.description ?? '',
    },
    validators: VALIDATORS,
    // TODO: save the event through the events API.
    onSubmit: (form) => {
      const details = { ...form, title: form.title.trim(), address: form.address.trim(), description: form.description.trim() }
      if (event) {
        updateEvent(event.id, details)
        navigate(PATHS.events, { replace: true })
      } else {
        navigate(generatePath(PATHS.eventDesigns, { id: createEvent(details) }), { replace: true })
      }
    },
  })

  if (id && event?.role !== 'host') return <Navigate to={PATHS.events} replace />

  return (
    <PageShell>
      <PageHeader title={event ? 'Edit Event' : 'Create Event'} backTo={PATHS.events} />
      <form onSubmit={handleSubmit} noValidate className={`${accountCard} mx-auto max-w-130 space-y-5 p-5 sm:p-7`}>
        <TextField label="Title" icon={Type} placeholder="Type here" {...fieldProps('title')} />
        <div className="grid gap-5 sm:grid-cols-2 sm:gap-3">
          <TextField label="Event Date" icon={CalendarDays} type="date" min={today()} {...fieldProps('date')} />
          <TextField label="Time" icon={Clock} type="time" {...fieldProps('time')} />
        </div>
        <TextField label="Address" icon={MapPin} placeholder="Enter your location" autoComplete="street-address" {...fieldProps('address')} />
        <fieldset>
          <legend className="mb-2.5 text-sm sm:text-base">Purchase Option</legend>
          <div className="space-y-2">
            {Object.entries(PURCHASE_OPTIONS).map(([option, { label, hint }]) => (
              <label key={option} className="flex cursor-pointer items-start gap-2.5 text-sm">
                <input
                  type="radio"
                  name="purchaseBy"
                  value={option}
                  checked={values.purchaseBy === option}
                  onChange={() => setValue('purchaseBy', option)}
                  className="mt-0.5 size-4 cursor-pointer accent-brand"
                />
                <span>
                  {label}
                  <span className="block text-xs text-white/50">{hint}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        <div>
          <label htmlFor="event-description" className="mb-2.5 block text-sm sm:text-base">Description</label>
          <textarea
            id="event-description"
            name="description"
            rows={5}
            value={values.description}
            onChange={(change) => setValue('description', change.target.value)}
            aria-invalid={Boolean(errors.description)}
            aria-describedby="description-count"
            placeholder="Type here"
            className={`w-full resize-y rounded-2xl border bg-field px-4 py-3 outline-none placeholder:text-muted focus:border-brand ${errors.description ? 'border-danger' : 'border-transparent'}`}
          />
          <p id="description-count" className={`mt-1 text-right text-xs ${values.description.length > DESCRIPTION_MAX ? 'text-danger' : 'text-white/45'}`}>
            {values.description.length}/{DESCRIPTION_MAX}
          </p>
          {errors.description && <p className="text-sm text-danger">{errors.description}</p>}
        </div>
        <SubmitButton>{event ? 'Update' : 'Create'}</SubmitButton>
      </form>
    </PageShell>
  )
}

/** Create a new event, or edit one the shopper hosts when the URL has an id. */
export default function EventFormPage() {
  const { id } = useParams()
  // Keyed so the form resets when another event opens.
  return <EventForm key={id ?? 'new'} id={id} />
}
