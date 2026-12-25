import { Check, Plus } from 'lucide-react'
import { generatePath, Navigate, useSearchParams } from 'react-router'
import EventNotFound from '../../components/events/EventNotFound'
import useEventFromUrl from '../../components/events/useEventFromUrl'
import PageHeader from '../../components/layout/PageHeader'
import PageShell from '../../components/layout/PageShell'
import CategoryTabs from '../../components/product/CategoryTabs'
import ProductCard from '../../components/product/ProductCard'
import CardGrid from '../../components/ui/CardGrid'
import SearchBar from '../../components/ui/SearchBar'
import { useEvents } from '../../context/eventsContext'
import { CATEGORIES } from '../../data/categories'
import { getByCategory, PRODUCTS, searchProducts } from '../../data/products'
import { PATHS } from '../../routes/paths'

/** Lets the host search the catalogue and add designs to their event. */
export default function ExploreDesignsPage() {
  const { event, isHost } = useEventFromUrl()
  const { addProduct, removeProduct } = useEvents()
  const [searchParams, setSearchParams] = useSearchParams()

  if (!event) return <EventNotFound />
  if (!isHost) return <Navigate to={generatePath(PATHS.eventDesigns, { id: event.id })} replace />

  const query = searchParams.get('q')?.trim() ?? ''
  const category = CATEGORIES.find(({ slug }) => slug === searchParams.get('category'))
  let products = PRODUCTS
  if (query) products = searchProducts(query)
  else if (category) products = getByCategory(category.slug)

  return (
    <PageShell>
      <PageHeader title="Explore Designs" backTo={generatePath(PATHS.eventDesigns, { id: event.id })} />
      <p className="mb-6 text-center text-white/65">
        Adding designs to <span className="text-white">{event.title}</span> · {event.products.length} added
      </p>
      <SearchBar
        key={query}
        label="Search designs"
        defaultValue={query}
        onSearch={(next) => setSearchParams(next ? { q: next } : {}, { replace: true, preventScrollReset: true })}
      />
      <div className="mt-6 mb-8">
        <CategoryTabs active={query ? null : (category?.slug ?? '')} replace />
      </div>
      <CardGrid
        items={products}
        emptyText="No designs match your search."
        renderItem={(product) => {
          const added = event.products.includes(product.slug)
          return (
            <ProductCard
              product={product}
              actions={
                <button
                  type="button"
                  aria-pressed={added}
                  aria-label={`${added ? 'Remove' : 'Add'} ${product.name} ${added ? 'from' : 'to'} event`}
                  onClick={() => (added ? removeProduct : addProduct)(event.id, product.slug)}
                  className={`inline-flex h-9 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg text-xs font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${added ? 'bg-emerald-600 hover:bg-danger' : 'bg-linear-to-r from-brand-blue to-brand hover:opacity-85'}`}
                >
                  {added ? <Check aria-hidden="true" className="size-4" /> : <Plus aria-hidden="true" className="size-4" />}
                  {added ? 'Added' : 'Add to Event'}
                </button>
              }
            />
          )
        }}
      />
    </PageShell>
  )
}
