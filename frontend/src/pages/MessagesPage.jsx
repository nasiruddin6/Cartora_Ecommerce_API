import { MessagesSquare } from 'lucide-react'
import { useParams, useSearchParams } from 'react-router'
import ChatPanel from '../components/chat/ChatPanel'
import ConversationList from '../components/chat/ConversationList'
import PageShell from '../components/layout/PageShell'
import { useInbox } from '../context/inboxContext'
import { getProduct } from '../data/products'
import { getVendor, VENDORS } from '../data/vendors'
import MessagePage from './MessagePage'

export default function MessagesPage() {
  const { slug } = useParams()
  const [searchParams] = useSearchParams()
  const { conversations } = useInbox()
  const vendor = slug ? getVendor(slug) : null

  if (slug && !vendor) {
    return <MessagePage title="Vendor not found" text="This vendor does not exist." />
  }

  // Only show the product strip for a product this vendor sells.
  const product = getProduct(searchParams.get('product'))
  const aboutProduct = product?.vendor.slug === vendor?.slug ? product : null

  const list = VENDORS.filter((item) => conversations[item.slug]?.length || item.slug === slug)
    .map((item) => ({ vendor: item, lastMessage: conversations[item.slug]?.at(-1) }))
    .toSorted((a, b) => (b.lastMessage?.sentAt ?? Infinity) - (a.lastMessage?.sentAt ?? Infinity))

  return (
    <PageShell>
      <h1 className={`mb-6 font-heading text-3xl font-semibold lg:text-4xl ${vendor ? 'max-lg:sr-only' : ''}`}>
        Messages
      </h1>
      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <div className={`min-w-0 ${vendor ? 'max-lg:hidden' : ''}`}>
          <ConversationList conversations={list} />
        </div>
        {vendor ? (
          <ChatPanel key={vendor.slug} vendor={vendor} product={aboutProduct} />
        ) : (
          <div className="flex min-h-80 flex-col items-center justify-center rounded-xl border border-white/10 bg-card/60 p-8 text-center max-lg:hidden">
            <MessagesSquare aria-hidden="true" className="size-12 text-brand-light" strokeWidth={1.5} />
            <p className="mt-4 text-white/60">Choose a conversation to read and reply.</p>
          </div>
        )}
      </div>
    </PageShell>
  )
}
