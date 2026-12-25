import { Bell, CheckCheck } from 'lucide-react'
import { Link } from 'react-router'
import { formatTimeAgo } from '../../utils/dates'

/** Notifications with unread markers and "Mark all as read". `icons` maps a kind to its icon. */
export default function NotificationList({ notifications, unreadCount, markRead, markAllRead, icons, emptyText }) {
  return (
    <>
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
          <p className="mt-4 text-white/65">{emptyText}</p>
        </div>
      ) : (
        <ul className="space-y-4">
          {notifications.map(({ id, kind, title, text, to, at, unread }) => {
            const Icon = icons[kind] ?? Bell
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
    </>
  )
}
