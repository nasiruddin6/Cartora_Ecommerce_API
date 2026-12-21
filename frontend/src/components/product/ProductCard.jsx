import { generatePath, Link } from 'react-router'
import { PATHS } from '../../routes/paths'
import RatingStars from './RatingStars'

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })

export default function ProductCard({ product }) {
  const { slug, name, vendor, image, price, discount, rating, reviews, customizable } = product
  const salePrice = price * (1 - discount / 100)

  return (
    <article className="group relative flex flex-col rounded-lg border border-white/15 bg-card p-1 transition-colors duration-200 hover:border-brand-light">
      <div className="overflow-hidden rounded-sm bg-white">
        <img
          src={image}
          alt=""
          width="600"
          height="600"
          loading="lazy"
          className="aspect-square w-full object-cover transition-transform duration-300 group-hover:scale-105 motion-reduce:transform-none"
        />
      </div>

      {discount > 0 && (
        <span className="absolute top-4 -left-1 bg-[#c400e0] py-1.5 pr-6 pl-2.5 text-xs [clip-path:polygon(0_0,100%_0,82%_50%,100%_100%,0_100%)]">
          {discount}% off
        </span>
      )}
      {customizable && (
        <span className="absolute top-4 right-3 rounded-sm bg-[#4457ff] px-2 py-1 text-xs">
          Mix Design
        </span>
      )}

      <div className="flex flex-1 flex-col gap-1.5 px-2.5 pt-3 pb-2">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
          <p className="text-white/85">
            {usd.format(salePrice)}
            {discount > 0 && (
              <s className="ml-2 text-xs text-muted">
                <span className="sr-only">Original price </span>
                {usd.format(price)}
              </s>
            )}
          </p>
          <p className="flex items-center gap-1.5 text-xs text-white/70">
            <RatingStars rating={rating} />
            {reviews} Reviews
          </p>
        </div>
        <h3 className="text-lg font-medium lg:text-xl">
          <Link
            to={generatePath(PATHS.product, { slug })}
            className="outline-none after:absolute after:inset-0 after:rounded-lg focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-brand"
          >
            {name}
          </Link>
        </h3>
        <p className="flex items-center gap-2 text-sm text-white/70 uppercase">
          <span
            aria-hidden="true"
            className="flex size-5 items-center justify-center rounded-full bg-linear-to-br from-brand-blue to-brand text-[10px] font-medium text-white"
          >
            {vendor.name[0]}
          </span>
          {vendor.name}
        </p>
      </div>
    </article>
  )
}
