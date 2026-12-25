import { EyeOff } from 'lucide-react'
import { generatePath, Link } from 'react-router'
import { categoryLabel, imageSrc, isDiscountActive, LOW_STOCK, vendorSalePrice } from '../../data/vendorProducts'
import { PATHS } from '../../routes/paths'
import { formatPrice } from '../../utils/pricing'
import RatingStars from '../product/RatingStars'

function StockTag({ stock }) {
  if (stock === 0) return <span className="bg-black/70 text-white/85">Out of stock</span>
  if (stock <= LOW_STOCK) return <span className="bg-amber-300/90 text-black">Only {stock} left</span>
  return <span className="bg-emerald-400/90 text-black">In stock</span>
}

/** One of the vendor's own products. `to` replaces the link to its details; `rank` and `children` add analytics. */
export default function VendorProductCard({ product, to, rank, children }) {
  const discounted = isDiscountActive(product)

  return (
    <article className="group relative flex flex-col rounded-lg border border-white/15 bg-card p-1 transition-colors duration-200 hover:border-brand-light">
      <div className="relative overflow-hidden rounded-sm bg-white">
        <img
          src={imageSrc(product.images[0])}
          alt=""
          loading="lazy"
          className={`aspect-square w-full object-cover transition-transform duration-300 group-hover:scale-105 motion-reduce:transform-none ${product.hidden ? 'opacity-45 grayscale' : ''}`}
        />
        <span className="absolute right-2 bottom-2 *:rounded-sm *:px-2 *:py-1 *:text-xs *:font-medium">
          <StockTag stock={product.stock} />
        </span>
        {product.hidden && (
          <span className="absolute top-2 left-2 inline-flex items-center gap-1.5 rounded-sm bg-black/75 px-2 py-1 text-xs">
            <EyeOff aria-hidden="true" className="size-3.5" />
            Hidden
          </span>
        )}
        {rank && (
          <span className="absolute bottom-2 left-2 rounded-sm bg-linear-to-r from-brand-blue to-brand px-2 py-1 text-xs font-semibold">
            <span className="sr-only">Rank </span>#{rank}
          </span>
        )}
        {product.mixDesign && <span className="absolute top-2 right-2 rounded-sm bg-[#4457ff] px-2 py-1 text-xs">Mix Design</span>}
      </div>
      <div className="flex flex-1 flex-col gap-1.5 px-2.5 pt-3 pb-2">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
          <p className="text-white/85">
            {formatPrice(vendorSalePrice(product))}
            {discounted && (
              <>
                <s className="ml-2 text-xs text-muted"><span className="sr-only">Original price </span>{formatPrice(product.price)}</s>
                <span className="ml-2 text-xs text-[#f0a8ff]">{product.discount}% off</span>
              </>
            )}
          </p>
          {product.reviews > 0 ? (
            <p className="flex items-center gap-1.5 text-xs text-white/70"><RatingStars rating={product.rating} />{product.reviews} Reviews</p>
          ) : (
            <p className="text-xs text-white/55">No reviews yet</p>
          )}
        </div>
        <h2 className="text-lg font-medium">
          <Link
            to={to ?? generatePath(PATHS.vendorProduct, { id: product.id })}
            className="outline-none after:absolute after:inset-0 after:rounded-lg focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-brand"
          >
            {product.name}
          </Link>
        </h2>
        <p className="text-sm text-white/55">{categoryLabel(product.category)}</p>
        {children}
      </div>
    </article>
  )
}
