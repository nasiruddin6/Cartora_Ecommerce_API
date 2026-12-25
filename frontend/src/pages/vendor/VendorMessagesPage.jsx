import { useEffect, useRef } from 'react'
import { MessagesSquare } from 'lucide-react'
import { generatePath, NavLink, useParams } from 'react-router'
import MessageComposer from '../../components/chat/MessageComposer'
import BackButton from '../../components/ui/BackButton'
import CustomerAvatar from '../../components/vendor-portal/CustomerAvatar'
import { useVendor } from '../../context/vendorContext'
import { PATHS } from '../../routes/paths'
import { formatTime, formatTimeAgo } from '../../utils/dates'

function Conversation({ chat }) {
  const { sendReply } = useVendor()
  const listRef = useRef(null)

  useEffect(() => {
    listRef.current.scrollTop = listRef.current.scrollHeight
  }, [chat.messages.length])

  const lastFromCustomer = chat.messages.findLast(({ mine }) => !mine)

  return (
    <section
      aria-label={`Conversation with ${chat.customer}`}
      className="flex h-[min(44rem,calc(100dvh-9rem))] min-h-110 flex-col overflow-hidden rounded-xl border border-accent-light/70 bg-[#1b0326]/60"
    >
      <header className="flex items-center gap-3 border-b border-white/15 bg-white/5 px-4 py-3">
        <div className="lg:hidden">
          <BackButton fallback={PATHS.vendorMessages} />
        </div>
        <CustomerAvatar name={chat.customer} />
        <div className="min-w-0">
          <h2 className="truncate font-medium">{chat.customer}</h2>
          {lastFromCustomer && <p className="text-xs text-white/55">Last message {formatTimeAgo(lastFromCustomer.sentAt)}</p>}
        </div>
      </header>
      <div ref={listRef} aria-live="polite" className="flex flex-1 flex-col gap-4 overflow-y-auto p-4">
        {chat.messages.length === 0 && (
          <p className="m-auto max-w-72 text-center text-sm text-white/55">Start the conversation with {chat.customer}.</p>
        )}
        {chat.messages.map(({ id, mine, text, sentAt }) => (
          <div key={id} className={`flex max-w-[85%] flex-col gap-1 sm:max-w-[70%] ${mine ? 'items-end self-end' : 'items-start'}`}>
            <p className={`rounded-2xl px-4 py-3 text-sm wrap-break-word whitespace-pre-wrap ${mine ? 'rounded-br-none bg-white/15' : 'rounded-bl-none bg-brand/35'}`}>
              {text}
            </p>
            <span className="text-[11px] text-white/45">{formatTime(sentAt)}</span>
          </div>
        ))}
        {chat.messages.some(({ local }) => local) && (
          <p className="text-center text-xs text-white/50">Messages are not connected yet, so the customer does not receive replies.</p>
        )}
      </div>
      <div className="border-t border-white/10 p-4">
        <MessageComposer onSend={(text) => sendReply(chat.id, text)} />
      </div>
    </section>
  )
}

/** Customer conversations for the vendor. */
export default function VendorMessagesPage() {
  const { id } = useParams()
  const { chats } = useVendor()
  const chat = chats.find((item) => item.id === id)
  const lastAt = (item) => item.messages.at(-1)?.sentAt ?? Infinity
  const list = chats.toSorted((a, b) => lastAt(b) - lastAt(a))

  return (
    <div>
      <h1 className={`mb-5 font-heading text-3xl font-semibold ${chat ? 'max-lg:sr-only' : ''}`}>Messages</h1>
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[280px_minmax(0,1fr)]">
        <nav aria-label="Conversations" className={chat ? 'max-xl:hidden' : ''}>
          <ul className="space-y-2">
            {list.map((item) => {
              const last = item.messages.at(-1)
              return (
                <li key={item.id}>
                  <NavLink
                    to={generatePath(PATHS.vendorConversation, { id: item.id })}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-lg p-3 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-brand ${isActive ? 'bg-brand/25' : 'bg-white/5 hover:bg-white/10'}`
                    }
                  >
                    <CustomerAvatar name={item.customer} />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-baseline justify-between gap-2">
                        <span className="truncate font-medium">{item.customer}</span>
                        {last && <span className="shrink-0 text-xs text-white/45">{formatTimeAgo(last.sentAt)}</span>}
                      </span>
                      <span className="mt-0.5 block truncate text-sm text-white/55">{!last ? 'No messages yet' : last.mine ? `You: ${last.text}` : last.text}</span>
                    </span>
                  </NavLink>
                </li>
              )
            })}
          </ul>
        </nav>
        {chat ? (
          <Conversation key={chat.id} chat={chat} />
        ) : id ? (
          <p className="rounded-xl border border-white/10 bg-card/60 p-8 text-center text-white/60">This conversation does not exist.</p>
        ) : (
          <div className="flex min-h-80 flex-col items-center justify-center rounded-xl border border-white/10 bg-card/60 p-8 text-center max-xl:hidden">
            <MessagesSquare aria-hidden="true" className="size-12 text-brand-light" strokeWidth={1.5} />
            <p className="mt-4 text-white/60">Choose a conversation to read and reply.</p>
          </div>
        )}
      </div>
      <p className="mt-4 text-center text-xs text-white/50">Customers and messages are samples.</p>
    </div>
  )
}
