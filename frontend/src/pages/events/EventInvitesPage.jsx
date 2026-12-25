import { generatePath, Navigate, useSearchParams } from 'react-router'
import { accountCard } from '../../components/account/styles'
import EventNotFound from '../../components/events/EventNotFound'
import GuestName from '../../components/events/GuestName'
import useEventFromUrl from '../../components/events/useEventFromUrl'
import PageHeader from '../../components/layout/PageHeader'
import PageShell from '../../components/layout/PageShell'
import TextLink from '../../components/ui/TextLink'
import { INVITE_STATUSES } from '../../data/events'
import { PATHS } from '../../routes/paths'

const FILTERS = [
  ['all', 'All', () => true],
  ['ordered', 'Order placed', ({ status }) => status === 'ordered'],
  ['pending', 'Pending', ({ status }) => status !== 'ordered'],
]

/** Everyone the host invited, filterable by whether they have ordered. */
export default function EventInvitesPage() {
  const { event, isHost } = useEventFromUrl()
  const [searchParams, setSearchParams] = useSearchParams()

  if (!event) return <EventNotFound />
  if (!isHost) return <Navigate to={PATHS.events} replace />

  const filter = FILTERS.find(([id]) => id === searchParams.get('status')) ?? FILTERS[0]
  const guests = event.invites.filter(filter[2])

  return (
    <PageShell>
      <PageHeader title="Total Invites" backTo={PATHS.events} />
      <div className={`${accountCard} mx-auto max-w-150 p-5 sm:p-7`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-white/70">
            {event.invites.length} invited to <span className="text-white">{event.title}</span>
          </p>
          <label className="flex items-center gap-2 text-sm">
            Show
            <select
              value={filter[0]}
              onChange={(change) => setSearchParams(change.target.value === 'all' ? {} : { status: change.target.value }, { replace: true })}
              className="h-9 cursor-pointer rounded-lg border border-white/20 bg-field px-3 outline-none focus:border-brand"
            >
              {FILTERS.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
            </select>
          </label>
        </div>
        {guests.length === 0 ? (
          <p className="mt-6 text-center text-white/65">
            {event.invites.length === 0 ? (
              <>No guests yet. <TextLink to={generatePath(PATHS.inviteFriends, { id: event.id })}>Invite friends</TextLink></>
            ) : 'No guests match this filter.'}
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-white/10">
            {guests.map((invite) => {
              const status = INVITE_STATUSES[invite.status] ?? INVITE_STATUSES.invited
              return (
                <li key={invite.email} className="flex items-center justify-between gap-3 py-3">
                  <GuestName invite={invite} />
                  <span className={`shrink-0 text-sm ${status.style}`}>{status.label}</span>
                </li>
              )
            })}
          </ul>
        )}
        {event.sample && <p className="mt-4 text-center text-xs text-white/50">Sample guests. Order status updates once invitations are connected.</p>}
      </div>
    </PageShell>
  )
}
