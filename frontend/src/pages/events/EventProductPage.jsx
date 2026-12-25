import { useState } from 'react'
import { MessageCircle, Ruler, ShoppingBag, Users } from 'lucide-react'
import { createSearchParams, generatePath, Link, Navigate, useNavigate, useParams } from 'react-router'
import Panel from '../../components/details/Panel'
import SizeGuideModal from '../../components/details/SizeGuideModal'
import SizePicker from '../../components/details/SizePicker'
import EventNotFound from '../../components/events/EventNotFound'
import useEventFromUrl from '../../components/events/useEventFromUrl'
import PageHeader from '../../components/layout/PageHeader'
import PageShell from '../../components/layout/PageShell'
import StockBadge from '../../components/product/StockBadge'
import { gradientButton } from '../../components/shop/styles'
import TextLink from '../../components/ui/TextLink'
import { useEvents } from '../../context/eventsContext'
import { useShop } from '../../context/shopContext'
import { PURCHASE_OPTIONS } from '../../data/events'
import { getProduct } from '../../data/products'
import { PATHS } from '../../routes/paths'
import { formatPrice, getSalePrice } from '../../utils/pricing'

const secondaryButton =
  'inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-white/10 text-sm transition-colors duration-200 hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'

/**
 * One design inside an event. What the shopper can do depends on who buys:
 * - By Creator: the host collects sizes and orders; guests submit their size.
 * - By Participants: everyone, host included, checks out their own piece.
 */
function EventProduct({ event, isHost, product }) {
  const navigate = useNavigate()
  const { setMySize } = useEvents()
  const { getAvailable, addToCart } = useShop()
  const [size, setSize] = useState(event.mySizes?.[product.slug] ?? null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [guideOpen, setGuideOpen] = useState(false)

  const { slug, name, image, vendor, sizes, stock } = product
  const hostOrders = event.purchaseBy === 'creator'
  const available = getAvailable(slug)
  const needsSize = sizes.length > 0 && !size

  const submitSize = () => {
    if (needsSize) return setError('Select a size first.')
    // TODO: send the size to the host through the events API.
    setMySize(event.id, slug, size)
    setNotice('Size saved here. The host will see it once event invitations are connected.')
  }

  const checkout = () => {
    if (needsSize) return setError('Select a size first.')
    addToCart(slug, { size, quantity: 1 })
    navigate(PATHS.checkout)
  }

  let action = null
  if (isHost && hostOrders) {
    action = (
      <Link to={generatePath(PATHS.eventSizes, { id: event.id, slug })} className={`${gradientButton} h-13 w-full`}>
        <Users aria-hidden="true" className="size-5" />
        {sizes.length > 0 ? 'View Guest Sizes & Order' : 'Order for Guests'}
      </Link>
    )
  } else if (hostOrders) {
    action = (
      <button type="button" onClick={submitSize} className={`${gradientButton} h-13 w-full`}>
        Submit Size
      </button>
    )
  } else {
    action = (
      <button type="button" onClick={checkout} disabled={available === 0} className={`${gradientButton} h-13 w-full`}>
        <ShoppingBag aria-hidden="true" className="size-5" />
        {available === 0 ? 'Out of Stock' : `Checkout Now - ${formatPrice(getSalePrice(product))}`}
      </button>
    )
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1fr)] lg:gap-10">
      <div className="overflow-hidden rounded-lg bg-white lg:sticky lg:top-6 lg:self-start">
        <img src={image} alt={name} width="600" height="600" className="aspect-square w-full object-cover" />
      </div>
      <div className="space-y-5">
        <div>
          <p className="text-sm text-brand-light">{event.title} · {PURCHASE_OPTIONS[event.purchaseBy].label}</p>
          <h1 className="mt-1 font-heading text-4xl font-semibold lg:text-5xl">{name}</h1>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <p className="text-3xl font-semibold text-brand-light">{formatPrice(getSalePrice(product))}</p>
            <StockBadge stock={stock} />
          </div>
          <p className="mt-2 text-sm text-white/60">by {vendor.name}</p>
        </div>
        <Panel title="How this event works">
          <p className="text-sm text-white/70">{PURCHASE_OPTIONS[event.purchaseBy].hint}</p>
        </Panel>
        <Panel title="Description">
          <p className="text-sm leading-relaxed text-white/70">{product.description}</p>
        </Panel>
        {sizes.length > 0 && !(isHost && hostOrders) && (
          <Panel>
            <SizePicker
              sizes={sizes}
              value={size}
              onChange={(next) => {
                setSize(next)
                setError('')
                setNotice('')
              }}
              error={error}
            />
          </Panel>
        )}
        <div>
          {action}
          <p aria-live="polite" className="mt-2 min-h-6 text-center text-sm text-white/75">
            {notice}
            {!notice && !isHost && hostOrders && event.mySizes?.[slug] && `Your saved size: ${event.mySizes[slug]}`}
          </p>
        </div>
        <div className={`grid gap-3 ${sizes.length > 0 ? 'grid-cols-2' : ''}`}>
          <Link
            to={{ pathname: generatePath(PATHS.conversation, { slug: vendor.slug }), search: createSearchParams({ product: slug }).toString() }}
            className={secondaryButton}
          >
            <MessageCircle aria-hidden="true" className="size-4" />
            Chat with Vendor
          </Link>
          {sizes.length > 0 && (
            <button type="button" onClick={() => setGuideOpen(true)} className={secondaryButton}>
              <Ruler aria-hidden="true" className="size-4" />
              Size Guide
            </button>
          )}
        </div>
        <p className="text-center text-sm text-white/60">
          Need a custom fit? <TextLink to={{ pathname: generatePath(PATHS.customDesignRequest, { slug }) }}>Send your measurements</TextLink>
        </p>
      </div>
      <SizeGuideModal open={guideOpen} onClose={() => setGuideOpen(false)} kind={product.sizeKind} />
    </div>
  )
}

export default function EventProductPage() {
  const { slug } = useParams()
  const { event, isHost } = useEventFromUrl()
  const product = getProduct(slug)

  if (!event) return <EventNotFound />
  const designsPath = generatePath(PATHS.eventDesigns, { id: event.id })
  if (!product || !event.products.includes(slug)) return <Navigate to={designsPath} replace />

  return (
    <PageShell>
      <PageHeader title="View Details" backTo={designsPath} as="p" />
      <EventProduct key={slug} event={event} isHost={isHost} product={product} />
    </PageShell>
  )
}
