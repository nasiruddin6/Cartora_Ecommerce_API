import { useId } from 'react'
import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import CardGrid from '../ui/CardGrid'
import ProductCard from './ProductCard'

/** `viewAllTo` links to the full list. `clearable` links back to the unfiltered page. */
export default function ProductSection({
  title,
  products,
  viewAllTo,
  clearable = false,
  replace = false,
}) {
  const headingId = useId()
  const linkLabel = clearable ? 'Clear' : 'View All'

  return (
    <section aria-labelledby={headingId}>
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 id={headingId} className="font-heading text-[28px] font-medium lg:text-[32px]">
          {title}
        </h2>
        {(viewAllTo || clearable) && (
          <Link
            to={clearable ? { search: '' } : viewAllTo}
            replace={replace}
            preventScrollReset={clearable}
            aria-label={`${linkLabel}: ${title}`}
            className="group inline-flex shrink-0 items-center gap-2 rounded-md font-medium text-brand-light transition-colors duration-200 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand lg:text-xl"
          >
            {linkLabel}
            <ArrowRight
              aria-hidden="true"
              className="size-5 transition-transform duration-200 group-hover:translate-x-1"
            />
          </Link>
        )}
      </div>
      <CardGrid
        items={products}
        renderItem={(product) => <ProductCard product={product} />}
        emptyText="No products found. Try another search or category."
      />
    </section>
  )
}
