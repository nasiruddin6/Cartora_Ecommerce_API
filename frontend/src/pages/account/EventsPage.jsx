import { CalendarDays, MapPin } from 'lucide-react'
import { generatePath, Link } from 'react-router'
import { accountCard } from '../../components/account/styles'
import PageHeader from '../../components/layout/PageHeader'
import PageShell from '../../components/layout/PageShell'
import RemoveButton from '../../components/shop/RemoveButton'
import { useShop } from '../../context/shopContext'
import { EVENTS } from '../../data/events'
import { PATHS } from '../../routes/paths'
import { formatDateTime } from '../../utils/dates'

export default function EventsPage() {
  const { getEventProducts, removeFromEvent } = useShop()

  // TODO: load, create and edit the shopper's events through the events API.
  return (
    <PageShell>
      <PageHeader title="My Events" backTo={PATHS.profile} />
      <div className="mx-auto max-w-200 space-y-5">
        {EVENTS.map(({ id, name, date, location }) => {
          const products = getEventProducts(id)
          return (
            <section key={id} aria-labelledby={`event-${id}`} className={`${accountCard} p-5`}>
              <h2 id={`event-${id}`} className="font-heading text-2xl font-semibold">{name}</h2>
              <p className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-white/70">
                <span className="flex items-center gap-2">
                  <CalendarDays aria-hidden="true" className="size-4" />
                  {formatDateTime(date)}
                </span>
                <span className="flex items-center gap-2">
                  <MapPin aria-hidden="true" className="size-4" />
                  {location}
                </span>
              </p>
              {products.length === 0 ? (
                <p className="mt-4 text-sm text-white/50">
                  No products yet. Choose “Add to Event” on a product to plan your outfit.
                </p>
              ) : (
                <ul className="mt-4 divide-y divide-white/10">
                  {products.map((product) => (
                    <li key={product.slug} className="relative flex items-center gap-3 py-3 pr-12">
                      <img src={product.image} alt="" className="size-14 shrink-0 rounded-sm object-cover" />
                      <Link
                        to={generatePath(PATHS.product, { slug: product.slug })}
                        className="rounded-sm text-sm transition-colors duration-200 hover:text-brand-light focus-visible:outline-2 focus-visible:outline-brand"
                      >
                        {product.name}
                      </Link>
                      <RemoveButton
                        label={`Remove ${product.name} from ${name}`}
                        onClick={() => removeFromEvent(id, product.slug)}
                      />
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )
        })}
        <p className="text-center text-xs text-white/50">These are sample events until you can create your own.</p>
      </div>
    </PageShell>
  )
}
