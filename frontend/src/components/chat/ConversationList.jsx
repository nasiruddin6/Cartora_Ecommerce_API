import { generatePath, NavLink } from 'react-router'
import { PATHS } from '../../routes/paths'
import { formatTimeAgo } from '../../utils/dates'

/** Vendors the shopper has talked to, newest conversation first. */
export default function ConversationList({ conversations }) {
  return (
    <nav aria-label="Conversations">
      <ul className="space-y-2">
        {conversations.map(({ vendor, lastMessage }) => (
          <li key={vendor.slug}>
            <NavLink
              to={generatePath(PATHS.conversation, { slug: vendor.slug })}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg p-3 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-brand ${
                  isActive ? 'bg-brand/25' : 'bg-white/5 hover:bg-white/10'
                }`
              }
            >
              <img src={vendor.image} alt="" className="size-11 shrink-0 rounded-full object-cover" />
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline justify-between gap-2">
                  <span className="truncate font-medium">{vendor.name}</span>
                  {lastMessage && (
                    <span className="shrink-0 text-xs text-white/45">
                      {formatTimeAgo(lastMessage.sentAt)}
                    </span>
                  )}
                </span>
                <span className="mt-0.5 block truncate text-sm text-white/55">
                  {lastMessage
                    ? `${lastMessage.mine ? 'You: ' : ''}${lastMessage.text || 'Sent a design'}`
                    : 'New conversation'}
                </span>
              </span>
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
