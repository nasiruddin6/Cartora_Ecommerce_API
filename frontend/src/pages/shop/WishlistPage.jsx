import { Heart } from 'lucide-react'
import { Link } from 'react-router'
import PageIntro from '../../components/layout/PageIntro'
import PageShell from '../../components/layout/PageShell'
import ItemCell from '../../components/shop/ItemCell'
import ItemList from '../../components/shop/ItemList'
import ItemProduct from '../../components/shop/ItemProduct'
import RemoveButton from '../../components/shop/RemoveButton'
import { pillButton } from '../../components/shop/styles'
import EmptyState from '../../components/ui/EmptyState'
import { useShop } from '../../context/shopContext'
import { PATHS } from '../../routes/paths'
import { formatPrice, getSalePrice } from '../../utils/pricing'

const COLUMNS = ['Product', 'Price', 'Stock Status']
const GRID = 'lg:grid-cols-[2.2fr_1.3fr_1fr_204px]'

function StockBadge({ inStock }) {
  return (
    <span
      className={`inline-block rounded-sm px-3 py-1 text-sm ${
        inStock ? 'bg-brand-blue/20 text-[#a9b8ff]' : 'bg-danger/20 text-[#ff7d9d]'
      }`}
    >
      {inStock ? 'In Stock' : 'Out of Stock'}
    </span>
  )
}

export default function WishlistPage() {
  const { wishlistProducts, isInCart, addToCart, toggleWishlist } = useShop()

  return (
    <PageShell>
      <PageIntro
        backTo={PATHS.home}
        title="My Wishlist"
        text="Save the products you love and revisit them anytime. Add them to your cart whenever you’re ready."
      />
      {wishlistProducts.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="Your wishlist is empty"
          text="Select the heart on a product to save it here."
        />
      ) : (
        <ItemList columns={COLUMNS} gridClass={GRID}>
          {wishlistProducts.map((product) => (
            <li
              key={product.slug}
              className={`relative grid gap-4 py-4 lg:items-center ${GRID}`}
            >
              <ItemProduct product={product} />
              <ItemCell label="Price">
                <span className="font-medium">{formatPrice(getSalePrice(product))}</span>
              </ItemCell>
              <ItemCell label="Stock Status">
                <StockBadge inStock={product.stock > 0} />
              </ItemCell>
              <div className="flex items-center gap-3">
                {isInCart(product.slug) ? (
                  <Link to={PATHS.cart} className={`${pillButton} w-full lg:w-38`}>
                    View Cart
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => addToCart(product.slug)}
                    disabled={product.stock === 0}
                    className={`${pillButton} w-full lg:w-38`}
                  >
                    Add to Cart
                  </button>
                )}
                <RemoveButton
                  label={`Remove ${product.name} from wishlist`}
                  onClick={() => toggleWishlist(product.slug)}
                />
              </div>
            </li>
          ))}
        </ItemList>
      )}
    </PageShell>
  )
}
