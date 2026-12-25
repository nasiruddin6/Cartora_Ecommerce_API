import { Plus, Shirt } from 'lucide-react'
import { generatePath, Link } from 'react-router'
import EventNotFound from '../../components/events/EventNotFound'
import useEventFromUrl from '../../components/events/useEventFromUrl'
import PageHeader from '../../components/layout/PageHeader'
import PageShell from '../../components/layout/PageShell'
import ProductCard from '../../components/product/ProductCard'
import { pillButton } from '../../components/shop/styles'
import CardGrid from '../../components/ui/CardGrid'
import { useEvents } from '../../context/eventsContext'
import { getProduct } from '../../data/products'
import { PATHS } from '../../routes/paths'

const cardButton =
  'inline-flex h-9 flex-1 cursor-pointer items-center justify-center rounded-lg text-xs font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'

/** Designs picked for one event. Hosts add, size and remove them; guests open them to order. */
export default function EventDesignsPage() {
  const { event, isHost } = useEventFromUrl()
  const { removeProduct } = useEvents()

  if (!event) return <EventNotFound />

  const products = event.products.map(getProduct).filter(Boolean)
  const productPath = (slug) => generatePath(PATHS.eventProduct, { id: event.id, slug })

  return (
    <PageShell>
      <PageHeader title={event.title} backTo={isHost ? PATHS.events : `${PATHS.events}?tab=invitations`} />
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-heading text-[28px] font-medium lg:text-[32px]">Event Designs</h2>
        {isHost && (
          <Link to={generatePath(PATHS.exploreDesigns, { id: event.id })} className={`${pillButton} h-10 gap-2 rounded-lg px-5`}>
            <Plus aria-hidden="true" className="size-4" />
            Add Design
          </Link>
        )}
      </div>
      {products.length === 0 ? (
        <div className="flex flex-col items-center rounded-lg border border-white/15 bg-card px-6 py-14 text-center">
          <Shirt aria-hidden="true" className="size-12 text-brand-light" strokeWidth={1.5} />
          <p className="mt-4 text-white/65">
            {isHost ? 'Add the designs your guests can wear.' : 'The host has not added designs yet.'}
          </p>
        </div>
      ) : (
        <CardGrid
          items={products}
          renderItem={(product) => (
            <ProductCard
              product={product}
              to={productPath(product.slug)}
              actions={
                isHost && (
                  <>
                    {event.purchaseBy === 'creator' && product.sizes.length > 0 && (
                      <Link to={generatePath(PATHS.eventSizes, { id: event.id, slug: product.slug })} className={`${cardButton} bg-accent hover:bg-accent-light`}>
                        View Sizes
                      </Link>
                    )}
                    <button type="button" onClick={() => removeProduct(event.id, product.slug)} aria-label={`Remove ${product.name}`} className={`${cardButton} bg-white/10 hover:bg-danger`}>
                      Remove
                    </button>
                  </>
                )
              }
            />
          )}
        />
      )}
    </PageShell>
  )
}
