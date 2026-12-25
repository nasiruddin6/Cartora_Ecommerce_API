import { Bell, CalendarHeart, CheckCheck, Package, RotateCcw, Shirt } from 'lucide-react'
import { Link } from 'react-router'
import PageIntro from '../components/layout/PageIntro'
import PageShell from '../components/layout/PageShell'
import useNotifications from '../hooks/useNotifications'
import { formatTimeAgo } from '../utils/dates'

const ICONS = { order: Package, return: RotateCcw, design: Shirt, event: CalendarHeart }

export default function NotificationsPage() {
  const { notifications, unreadCount, markRead, markAllRead } = useNotifications()

  return (
    <PageShell>
      <PageIntro title="Notifications" text="Orders, returns, design requests and invitations, all in one place." />
      <div className="mx-auto max-w-195">
        <div className="mb-4 flex items-center justify-between gap-3">
          <p aria-live="polite" className="text-sm text-white/60">
            {unreadCount > 0 ? `${unreadCount} unread` : 'You are all caught up.'}
          </p>
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={markAllRead}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md text-sm text-brand-light transition-colors duration-200 hover:text-white focus-visible:outline-2 focus-visible:outline-brand"
            >
              <CheckCheck aria-hidden="true" className="size-4" />
              Mark all as read
            </button>
          )}
        </div>
        {notifications.length === 0 ? (
          <div className="flex flex-col items-center rounded-lg border border-white/15 bg-card px-6 py-14 text-center">
            <Bell aria-hidden="true" className="size-12 text-brand-light" strokeWidth={1.5} />
            <p className="mt-4 text-white/65">No notifications yet. Updates on your orders will show up here.</p>
          </div>
        ) : (
          <ul className="space-y-4">
            {notifications.map(({ id, kind, title, text, to, at, unread }) => {
              const Icon = ICONS[kind] ?? Bell
              return (
                <li key={id}>
                  <Link
                    to={to}
                    onClick={() => markRead(id)}
                    className={`flex items-start gap-4 rounded-xl border px-5 py-4 transition-colors duration-200 hover:border-brand-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
                      unread ? 'border-white/30 bg-linear-to-r from-brand/20 to-white/5' : 'border-white/12 bg-card/70'
                    }`}
                  >
                    <span className={`mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-full ${unread ? 'bg-linear-to-br from-brand-blue to-brand' : 'bg-white/10 text-white/70'}`}>
                      <Icon aria-hidden="true" className="size-4.5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                        <span className={`font-medium ${unread ? '' : 'text-white/80'}`}>
                          {unread && <span className="sr-only">Unread: </span>}
                          {title}
                        </span>
                        {at && <span className="text-xs text-white/50">{formatTimeAgo(at)}</span>}
                      </span>
                      <span className="mt-0.5 block text-sm text-white/60">{text}</span>
                    </span>
                    {unread && <span aria-hidden="true" className="mt-2 size-2.5 shrink-0 rounded-full bg-brand-light" />}
                  </Link>
                </li>
              )
            })}
          </ul>
        )}
        {notifications.length > 0 && (
          <p className="mt-6 text-center text-xs text-white/50">Updates on sample orders, designs and invitations are samples too.</p>
        )}
      </div>
    </PageShell>
  )
}
