import { CalendarDays, MapPin, Pencil, Send } from 'lucide-react'
import { generatePath, Link } from 'react-router'
import { PURCHASE_OPTIONS } from '../../data/events'
import { PATHS } from '../../routes/paths'
import { formatEventDate } from '../../utils/dates'

const smallButton =
  'inline-flex h-9 items-center justify-center gap-1.5 rounded-lg px-4 text-xs font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'

export default function EventCard({ event }) {
  const { id, role, title, description, date, time, address, purchaseBy } = event
  const isHost = role === 'host'

  return (
    <li className="rounded-xl border border-white/20 bg-linear-to-br from-white/8 to-brand/10 p-5">
      <div className="flex items-start justify-between gap-3">
        <h2 className="font-heading text-xl font-semibold lg:text-2xl">{title}</h2>
        <div className="flex shrink-0 items-center gap-2">
          {event.sample && <span className="text-xs text-white/40">Sample</span>}
          <span className="rounded-full bg-brand/30 px-3 py-1 text-xs text-[#d2b0ff]">{PURCHASE_OPTIONS[purchaseBy].label}</span>
          {isHost && (
            <Link
              to={generatePath(PATHS.editEvent, { id })}
              aria-label={`Edit ${title}`}
              className="inline-flex size-9 items-center justify-center rounded-full text-brand-light transition-colors duration-200 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-brand"
            >
              <Pencil aria-hidden="true" className="size-4" />
            </Link>
          )}
        </div>
      </div>
      {!isHost && <p className="mt-1 text-sm text-brand-light">Hosted by {event.host}</p>}
      {description && <p className="mt-2 line-clamp-3 text-sm text-white/65">{description}</p>}
      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5 text-sm text-white/80">
          <p className="flex items-center gap-2">
            <CalendarDays aria-hidden="true" className="size-4" />
            {formatEventDate(date, time)}
          </p>
          <p className="flex items-center gap-2">
            <MapPin aria-hidden="true" className="size-4" />
            {address}
          </p>
          {isHost && (
            <Link to={generatePath(PATHS.eventInvites, { id })} className="inline-block rounded-sm text-accent-light underline hover:text-white focus-visible:outline-2 focus-visible:outline-brand">
              Total invites: {event.invites.length}
            </Link>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to={generatePath(PATHS.eventDesigns, { id })} className={`${smallButton} bg-accent hover:bg-accent-light`}>
            View Designs
          </Link>
          {isHost && (
            <Link to={generatePath(PATHS.inviteFriends, { id })} className={`${smallButton} bg-linear-to-r from-brand-blue to-brand hover:opacity-85`}>
              <Send aria-hidden="true" className="size-3.5" />
              Send Invitation
            </Link>
          )}
        </div>
      </div>
    </li>
  )
}
