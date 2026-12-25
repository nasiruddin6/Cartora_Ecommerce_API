import { useEffect, useState } from 'react'
import { SAMPLE_EVENTS } from '../data/events'
import { getProduct } from '../data/products'
import { readList, writeList } from '../utils/storage'
import { EventsContext } from './eventsContext'

const EVENTS_KEY = 'cartora:events'

const loadEvents = () => {
  const saved = readList(EVENTS_KEY)
    .filter((event) => event?.id && event.title && ['host', 'guest'].includes(event.role))
    .map((event) => ({ ...event, products: (event.products ?? []).filter((slug) => getProduct(slug)) }))
  return saved.length > 0 ? saved : SAMPLE_EVENTS
}

// TODO: load events and send invitations through the events API once the backend is ready.
export default function EventsProvider({ children }) {
  const [events, setEvents] = useState(loadEvents)

  useEffect(() => { writeList(EVENTS_KEY, events) }, [events])

  const update = (id, change) =>
    setEvents((current) => current.map((event) => (event.id === id ? change(event) : event)))

  const value = {
    events,
    getEvent: (id) => events.find((event) => event.id === id),
    hostedEvents: events.filter((event) => event.role === 'host'),
    /** Creates an event and returns its id. */
    createEvent: (details) => {
      const id = crypto.randomUUID()
      setEvents((current) => [{ ...details, id, role: 'host', products: [], invites: [] }, ...current])
      return id
    },
    updateEvent: (id, details) => update(id, (event) => ({ ...event, ...details })),
    addProduct: (id, slug) =>
      update(id, (event) =>
        event.products.includes(slug) ? event : { ...event, products: [...event.products, slug] },
      ),
    removeProduct: (id, slug) =>
      update(id, (event) => ({ ...event, products: event.products.filter((item) => item !== slug) })),
    /** Adds new email addresses only, so nobody is invited twice. */
    addInvites: (id, emails) =>
      update(id, (event) => {
        const known = new Set(event.invites.map(({ email }) => email))
        const added = emails
          .filter((email) => !known.has(email))
          .map((email) => ({ email, name: '', status: 'invited', sizes: {} }))
        return { ...event, invites: [...event.invites, ...added] }
      }),
    setGuestSizes: (id, slug, sizesByEmail) =>
      update(id, (event) => ({
        ...event,
        invites: event.invites.map((invite) => ({
          ...invite,
          sizes: { ...invite.sizes, [slug]: sizesByEmail[invite.email] ?? '' },
        })),
      })),
    setMySize: (id, slug, size) =>
      update(id, (event) => ({ ...event, mySizes: { ...event.mySizes, [slug]: size } })),
  }

  return <EventsContext value={value}>{children}</EventsContext>
}
