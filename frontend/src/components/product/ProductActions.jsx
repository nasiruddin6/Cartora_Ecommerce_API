import { Check, Heart, ShoppingBag } from 'lucide-react'
import { generatePath, Link } from 'react-router'
import { useShop } from '../../context/shopContext'
import { PATHS } from '../../routes/paths'

const actionStyle =
  'inline-flex size-10 cursor-pointer items-center justify-center rounded-full border transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'
const idleStyle = 'border-white/20 bg-black/65 text-white hover:bg-brand'
const activeStyle = 'border-transparent bg-brand text-white hover:bg-brand-hover'

/** Wishlist and cart buttons shown on a product card. */
export default function ProductActions({ product }) {
  const { slug, name, stock } = product
  const { isInCart, isInWishlist, addToCart, toggleWishlist } = useShop()
  const saved = isInWishlist(slug)

  return (
    <div className="absolute right-3 bottom-3 z-10 flex gap-2">
      <button
        type="button"
        onClick={() => toggleWishlist(slug)}
        aria-pressed={saved}
        aria-label={`Save ${name} to wishlist`}
        className={`${actionStyle} ${saved ? activeStyle : idleStyle}`}
      >
        <Heart aria-hidden="true" className={`size-5 ${saved ? 'fill-current' : ''}`} />
      </button>
      {isInCart(slug) ? (
        <Link
          to={PATHS.cart}
          aria-label={`${name} is in your cart. View cart`}
          className={`${actionStyle} ${activeStyle}`}
        >
          <Check aria-hidden="true" className="size-5" />
        </Link>
      ) : (
        stock > 0 &&
        (product.sizes.length > 0 ? (
          <Link
            to={generatePath(PATHS.product, { slug })}
            aria-label={`Choose a size for ${name}`}
            className={`${actionStyle} ${idleStyle}`}
          >
            <ShoppingBag aria-hidden="true" className="size-5" />
          </Link>
        ) : (
          <button
            type="button"
            onClick={() => addToCart(slug)}
            aria-label={`Add ${name} to cart`}
            className={`${actionStyle} ${idleStyle}`}
          >
            <ShoppingBag aria-hidden="true" className="size-5" />
          </button>
        ))
      )}
    </div>
  )
}
