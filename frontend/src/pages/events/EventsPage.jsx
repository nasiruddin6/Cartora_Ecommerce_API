import { CalendarPlus, Plus } from 'lucide-react'
import { Link, useSearchParams } from 'react-router'
import EventCard from '../../components/events/EventCard'
import PageIntro from '../../components/layout/PageIntro'
import PageShell from '../../components/layout/PageShell'
import { pillButton } from '../../components/shop/styles'
import { useEvents } from '../../context/eventsContext'
import { PATHS } from '../../routes/paths'

const TABS = [
  ['created', 'Created'],
  ['invitations', 'Invitations'],
]

export default function EventsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { events } = useEvents()
  const tab = searchParams.get('tab') === 'invitations' ? 'invitations' : 'created'
  const list = events.filter((event) => event.role === (tab === 'created' ? 'host' : 'guest'))

  return (
    <PageShell>
      <PageIntro
        backTo={PATHS.profile}
        title="Events"
        text="Plan matching outfits for your event with your chosen tailor. Invite your friends, share the designs, and let everyone order easily from the same vendor."
      />
      <div className="flex flex-col items-center gap-4 sm:relative">
        <div role="tablist" aria-label="Event lists" className="inline-flex rounded-lg bg-white/15 p-1">
          {TABS.map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              onClick={() => setSearchParams(id === 'created' ? {} : { tab: id }, { replace: true, preventScrollReset: true })}
              className={`h-9 w-32 cursor-pointer rounded-md text-sm font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-brand ${tab === id ? 'bg-brand' : 'text-white/75 hover:text-white'}`}
            >
              {label}
            </button>
          ))}
        </div>
        <Link to={PATHS.newEvent} className={`${pillButton} h-10 gap-2 rounded-lg px-5 sm:absolute sm:top-0 sm:right-0`}>
          <Plus aria-hidden="true" className="size-4" />
          Create Event
        </Link>
      </div>
      <p className="mt-6 text-center text-sm text-white/55">
        {tab === 'created' ? 'Events you are hosting.' : 'Events you have been invited to.'}
      </p>
      <div role="tabpanel" aria-label={tab === 'created' ? 'Created' : 'Invitations'} className="mx-auto mt-6 max-w-200">
        {list.length === 0 ? (
          <div className="flex flex-col items-center rounded-lg border border-white/15 bg-card px-6 py-14 text-center">
            <CalendarPlus aria-hidden="true" className="size-12 text-brand-light" strokeWidth={1.5} />
            <p className="mt-4 text-white/65">
              {tab === 'created' ? 'You have not created an event yet.' : 'You have no invitations yet.'}
            </p>
          </div>
        ) : (
          <ul className="space-y-5">
            {list.map((event) => <EventCard key={event.id} event={event} />)}
          </ul>
        )}
        {list.some(({ sample }) => sample) && (
          <p className="mt-4 text-center text-xs text-white/50">Events marked “Sample” show how events work until invitations are connected.</p>
        )}
      </div>
    </PageShell>
  )
}
