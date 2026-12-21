import { generatePath, useParams } from 'react-router'
import PageHeader from '../components/layout/PageHeader'
import PageShell from '../components/layout/PageShell'
import RatingStars from '../components/product/RatingStars'
import TextLink from '../components/ui/TextLink'
import { getProduct } from '../data/products'
import { getReviews } from '../data/reviews'
import { PATHS } from '../routes/paths'
import { formatAge } from '../utils/dates'
import MessagePage from './MessagePage'

const initials = (name) =>
  name
    .split(' ')
    .map((part) => part[0])
    .join('')

export default function ProductReviewsPage() {
  const { slug } = useParams()
  const product = getProduct(slug)

  if (!product) {
    return <MessagePage title="Product not found" text="This product does not exist." />
  }

  // TODO: load this product's reviews, page by page, from the reviews API.
  const reviews = getReviews().slice(0, product.reviews)

  return (
    <PageShell>
      <PageHeader title="View Reviews" backTo={generatePath(PATHS.product, { slug })} />
      <div className="max-w-220">
        <div className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-2">
          <TextLink tone="plain" to={generatePath(PATHS.product, { slug })} className="text-lg font-medium">
            {product.name}
          </TextLink>
          <p className="flex items-center gap-2 text-sm text-white/70">
            <RatingStars rating={product.rating} />
            {product.rating} out of 5 from {product.reviews} reviews
          </p>
        </div>

        <ul className="divide-y divide-white/10 overflow-hidden rounded-lg border border-white/10 bg-card/80">
          {reviews.map(({ id, name, rating, daysAgo, text }) => (
            <li key={id} className="flex gap-4 p-5">
              <span
                aria-hidden="true"
                className="flex size-11 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-brand-blue to-brand text-sm font-medium"
              >
                {initials(name)}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
                  <div>
                    <p className="font-heading text-lg font-semibold">{name}</p>
                    <RatingStars rating={rating} />
                  </div>
                  <p className="text-xs text-white/50">{formatAge(daysAgo * 24 * 60)}</p>
                </div>
                <p className="mt-2 text-sm text-white/70">{text}</p>
              </div>
            </li>
          ))}
        </ul>
        {reviews.length < product.reviews && (
          <p className="mt-4 text-sm text-white/50">
            Showing the {reviews.length} latest of {product.reviews} reviews.
          </p>
        )}
      </div>
    </PageShell>
  )
}
