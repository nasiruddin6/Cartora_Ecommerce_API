import { useState } from 'react'
import { CalendarDays, MapPin } from 'lucide-react'
import { Link } from 'react-router'
import { useEvents } from '../../context/eventsContext'
import { PATHS } from '../../routes/paths'
import { formatEventDate } from '../../utils/dates'
import SubmitButton from '../ui/SubmitButton'
import Modal from '../ui/Modal'

/** Adds a product to one of the events the shopper hosts. */
export default function EventModal({ open, onClose, product, onAdded }) {
  const { hostedEvents, addProduct } = useEvents()
  const [eventId, setEventId] = useState('')
  const [error, setError] = useState('')

  const close = () => {
    setError('')
    onClose()
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    if (!eventId) return setError('Choose an event.')
    addProduct(eventId, product.slug)
    onAdded(hostedEvents.find(({ id }) => id === eventId))
    close()
  }

  return (
    <Modal open={open} onClose={close} title="Choose an Event">
      {hostedEvents.length === 0 ? (
        <div className="mt-6 text-center">
          <p className="text-white/70">You have not created an event yet.</p>
          <Link to={PATHS.newEvent} className="mt-6 inline-flex h-12 items-center justify-center rounded-xl bg-brand px-8 font-medium transition-colors duration-200 hover:bg-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">
            Create Event
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="mt-6">
          <fieldset aria-describedby={error ? 'event-error' : undefined} className="max-h-[50dvh] space-y-4 overflow-y-auto p-0.5">
            <legend className="sr-only">Events</legend>
            {hostedEvents.map(({ id, title, date, time, address, products }) => (
              <label
                key={id}
                className="flex cursor-pointer items-start gap-4 rounded-2xl border border-white/30 bg-white/5 p-4 transition-colors duration-200 has-checked:border-brand-light has-focus-visible:outline-2 has-focus-visible:outline-brand hover:border-brand-light"
              >
                <span className="flex-1 space-y-2">
                  <span className="block font-heading text-xl font-semibold">{title}</span>
                  <span className="flex items-center gap-2 text-sm text-white/75">
                    <CalendarDays aria-hidden="true" className="size-4" />
                    {formatEventDate(date, time)}
                  </span>
                  <span className="flex items-center gap-2 text-sm text-white/75">
                    <MapPin aria-hidden="true" className="size-4" />
                    {address}
                  </span>
                  {products.includes(product.slug) && (
                    <span className="block text-sm text-brand-light">Already added</span>
                  )}
                </span>
                <input
                  type="radio"
                  name="event"
                  value={id}
                  checked={eventId === id}
                  onChange={() => {
                    setEventId(id)
                    setError('')
                  }}
                  className="mt-1 size-5 cursor-pointer accent-brand"
                />
              </label>
            ))}
          </fieldset>
          {error && <p id="event-error" className="mt-3 text-sm text-danger">{error}</p>}
          <SubmitButton className="mt-6">Apply</SubmitButton>
        </form>
      )}
    </Modal>
  )
}
