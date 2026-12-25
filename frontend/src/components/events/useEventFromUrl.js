import { useParams } from 'react-router'
import { useEvents } from '../../context/eventsContext'

/** The event named in the URL, and whether the shopper hosts it. */
export default function useEventFromUrl() {
  const { id } = useParams()
  const { getEvent } = useEvents()
  const event = getEvent(id)
  return { event, isHost: event?.role === 'host' }
}
