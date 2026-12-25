import { useState } from 'react'
import { ShoppingBag } from 'lucide-react'
import { generatePath, Navigate, useParams } from 'react-router'
import { accountCard } from '../../components/account/styles'
import EventNotFound from '../../components/events/EventNotFound'
import GuestName from '../../components/events/GuestName'
import useEventFromUrl from '../../components/events/useEventFromUrl'
import PageHeader from '../../components/layout/PageHeader'
import PageShell from '../../components/layout/PageShell'
import { gradientButton } from '../../components/shop/styles'
import SubmitButton from '../../components/ui/SubmitButton'
import TextLink from '../../components/ui/TextLink'
import { useEvents } from '../../context/eventsContext'
import { useShop } from '../../context/shopContext'
import { getProduct } from '../../data/products'
import { PATHS } from '../../routes/paths'

function EventSizes({ slug }) {
  const { event, isHost } = useEventFromUrl()
  const { setGuestSizes } = useEvents()
  const { getAvailable, addToCart } = useShop()
  const product = getProduct(slug)
  const [sizes, setSizes] = useState(() =>
    Object.fromEntries((event?.invites ?? []).map((invite) => [invite.email, invite.sizes?.[slug] ?? ''])),
  )
  const [message, setMessage] = useState(null)

  if (!event) return <EventNotFound />
  const designsPath = generatePath(PATHS.eventDesigns, { id: event.id })
  if (!isHost || event.purchaseBy !== 'creator' || !product || !event.products.includes(slug)) {
    return <Navigate to={designsPath} replace />
  }

  const hasSizes = product.sizes.length > 0
  const chosen = hasSizes ? Object.values(sizes).filter(Boolean) : event.invites.map(() => null)

  const save = (submit) => {
    submit.preventDefault()
    setGuestSizes(event.id, slug, sizes)
    setMessage({ text: 'Sizes updated.' })
  }

  const order = () => {
    if (chosen.length === 0) {
      return setMessage({ error: true, text: hasSizes ? 'Set at least one guest’s size first.' : 'Invite guests first.' })
    }
    if (chosen.length > getAvailable(slug)) {
      return setMessage({ error: true, text: `Only ${getAvailable(slug)} left in stock for you to add.` })
    }
    setGuestSizes(event.id, slug, sizes)
    const counts = chosen.reduce((total, size) => total.set(size, (total.get(size) ?? 0) + 1), new Map())
    counts.forEach((quantity, size) => addToCart(slug, { size, quantity }))
    setMessage({ text: `Added ${chosen.length} to your cart.`, link: true })
  }

  return (
    <PageShell>
      <PageHeader title="Guest Sizes" backTo={designsPath} />
      <div className={`${accountCard} mx-auto max-w-150 p-5 sm:p-7`}>
        <div className="flex items-center gap-4">
          <img src={product.image} alt="" className="size-16 shrink-0 rounded-md bg-white object-cover" />
          <div>
            <h2 className="font-heading text-2xl font-semibold">{product.name}</h2>
            <p className="text-sm text-white/60">{event.title}</p>
          </div>
        </div>
        {event.invites.length === 0 ? (
          <p className="mt-6 text-center text-white/65">
            No guests yet. <TextLink to={generatePath(PATHS.inviteFriends, { id: event.id })}>Invite friends</TextLink>
          </p>
        ) : (
          <form onSubmit={save} className="mt-6">
            <ul className="divide-y divide-white/10">
              {event.invites.map((invite) => (
                <li key={invite.email} className="flex items-center justify-between gap-3 py-3">
                  <GuestName invite={invite} />
                  {hasSizes && (
                    <select
                      aria-label={`Size for ${invite.name || invite.email}`}
                      value={sizes[invite.email]}
                      onChange={(change) => {
                        setSizes((current) => ({ ...current, [invite.email]: change.target.value }))
                        setMessage(null)
                      }}
                      className="h-10 shrink-0 cursor-pointer rounded-lg border border-white/20 bg-field px-3 text-sm outline-none focus:border-brand"
                    >
                      <option value="">Not set</option>
                      {product.sizes.map((size) => <option key={size} value={size}>{size}</option>)}
                    </select>
                  )}
                </li>
              ))}
            </ul>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {hasSizes && <SubmitButton>Update</SubmitButton>}
              <button type="button" onClick={order} className={`${gradientButton} h-14 rounded-2xl sm:h-16 ${hasSizes ? '' : 'sm:col-span-2'}`}>
                <ShoppingBag aria-hidden="true" className="size-5" />
                Add {chosen.length} to Cart
              </button>
            </div>
          </form>
        )}
        <p aria-live="polite" className={`mt-4 min-h-6 text-center text-sm ${message?.error ? 'text-danger' : 'text-white/75'}`}>
          {message?.text} {message?.link && <TextLink to={PATHS.cart}>View cart</TextLink>}
        </p>
      </div>
    </PageShell>
  )
}

/** The host sets each guest's size for one design, then adds them all to the cart. */
export default function EventSizesPage() {
  const { id, slug } = useParams()
  return <EventSizes key={`${id}:${slug}`} slug={slug} />
}
