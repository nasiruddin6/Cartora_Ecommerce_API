import { useState } from 'react'
import { CalendarDays, MapPin } from 'lucide-react'
import { useShop } from '../../context/shopContext'
import { EVENTS } from '../../data/events'
import { formatDateTime } from '../../utils/dates'
import SubmitButton from '../ui/SubmitButton'
import Modal from '../ui/Modal'

/** Lets the shopper add a product to one of their events. */
export default function EventModal({ open, onClose, product, onAdded }) {
  const { isInEvent, addToEvent } = useShop()
  const [eventId, setEventId] = useState('')
  const [error, setError] = useState('')

  const close = () => {
    setError('')
    onClose()
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    if (!eventId) return setError('Choose an event.')
    addToEvent(eventId, product.slug)
    onAdded(EVENTS.find(({ id }) => id === eventId))
    close()
  }

  // TODO: load the shopper's own events once the events API is ready.
  return (
    <Modal open={open} onClose={close} title="Choose an Event">
      <form onSubmit={handleSubmit} noValidate className="mt-6">
        <fieldset aria-describedby={error ? 'event-error' : undefined} className="space-y-4">
          <legend className="sr-only">Events</legend>
          {EVENTS.map(({ id, name, date, location }) => (
            <label
              key={id}
              className="flex cursor-pointer items-start gap-4 rounded-2xl border border-white/30 bg-white/5 p-4 transition-colors duration-200 has-checked:border-brand-light has-focus-visible:outline-2 has-focus-visible:outline-brand hover:border-brand-light"
            >
              <span className="flex-1 space-y-2">
                <span className="block font-heading text-xl font-semibold">{name}</span>
                <span className="flex items-center gap-2 text-sm text-white/75">
                  <CalendarDays aria-hidden="true" className="size-4" />
                  {formatDateTime(date)}
                </span>
                <span className="flex items-center gap-2 text-sm text-white/75">
                  <MapPin aria-hidden="true" className="size-4" />
                  {location}
                </span>
                {isInEvent(id, product.slug) && (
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
        {error && (
          <p id="event-error" className="mt-3 text-sm text-danger">
            {error}
          </p>
        )}
        <p className="mt-4 text-center text-xs text-white/50">
          These are sample events until you can create your own.
        </p>
        <SubmitButton className="mt-6">Apply</SubmitButton>
      </form>
    </Modal>
  )
}
