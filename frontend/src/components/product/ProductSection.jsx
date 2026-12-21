import { useId } from 'react'
import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import ProductCard from './ProductCard'

export default function ProductSection({ title, products, viewAllTo, viewAllLabel = 'View All' }) {
  const headingId = useId()

  return (
    <section aria-labelledby={headingId}>
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 id={headingId} className="font-heading text-[28px] font-medium lg:text-[32px]">
          {title}
        </h2>
        {viewAllTo && (
          <Link
            to={viewAllTo}
            preventScrollReset={viewAllTo === '/'}
            aria-label={`${viewAllLabel}: ${title}`}
            className="group inline-flex shrink-0 items-center gap-2 rounded-md font-medium text-brand-light transition-colors duration-200 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand lg:text-xl"
          >
            {viewAllLabel}
            <ArrowRight
              aria-hidden="true"
              className="size-5 transition-transform duration-200 group-hover:translate-x-1"
            />
          </Link>
        )}
      </div>
      {products.length > 0 ? (
        <ul className="grid gap-4 min-[480px]:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {products.map((product) => (
            <li key={product.slug} className="grid">
              <ProductCard product={product} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-lg border border-white/15 bg-card px-6 py-14 text-center text-white/70">
          No products found. Try another search or category.
        </p>
      )}
    </section>
  )
}
