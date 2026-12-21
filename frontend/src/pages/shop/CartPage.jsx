import { ShoppingBag } from 'lucide-react'
import { createSearchParams, Link } from 'react-router'
import PageIntro from '../../components/layout/PageIntro'
import PageShell from '../../components/layout/PageShell'
import Recommendations from '../../components/product/Recommendations'
import ItemCell from '../../components/shop/ItemCell'
import ItemList from '../../components/shop/ItemList'
import ItemProduct from '../../components/shop/ItemProduct'
import QuantityStepper from '../../components/shop/QuantityStepper'
import RemoveButton from '../../components/shop/RemoveButton'
import { pillButton } from '../../components/shop/styles'
import EmptyState from '../../components/ui/EmptyState'
import { useShop } from '../../context/shopContext'
import { PATHS } from '../../routes/paths'
import { formatPrice, getLineTotal, getSalePrice, getSubtotal } from '../../utils/pricing'

const COLUMNS = ['Product', 'Price', 'Quantity', 'Subtotal']
const GRID = 'lg:grid-cols-[2.2fr_0.8fr_1.1fr_0.9fr_204px]'

const itemName = (product, size) => (size ? `${product.name}, size ${size}` : product.name)

export default function CartPage() {
  const { cartLines, setQuantity, removeFromCart } = useShop()

  return (
    <PageShell>
      <PageIntro
        backTo={PATHS.home}
        title="My Shopping Cart"
        text="Review your selected items before completing your order. You can update quantities, remove products, or continue shopping to add more."
      />
      {cartLines.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title="Your cart is empty"
          text="Add a product and it will show up here."
        />
      ) : (
        <ItemList
          columns={COLUMNS}
          gridClass={GRID}
          footer={
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-end sm:gap-8">
              <p className="flex justify-between gap-4 text-lg">
                Subtotal <strong className="font-semibold">{formatPrice(getSubtotal(cartLines))}</strong>
              </p>
              <Link to={PATHS.checkout} className={pillButton}>
                Check Out All
              </Link>
            </div>
          }
        >
          {cartLines.map(({ id, product, size, quantity, maxQuantity }) => (
            <li
              key={id}
              className={`relative grid gap-4 py-4 lg:items-center ${GRID}`}
            >
              <ItemProduct product={product} size={size} />
              <ItemCell label="Price">{formatPrice(getSalePrice(product))}</ItemCell>
              <ItemCell label="Quantity">
                <QuantityStepper
                  name={itemName(product, size)}
                  value={quantity}
                  max={maxQuantity}
                  onChange={(next) => setQuantity(id, next)}
                />
              </ItemCell>
              <ItemCell label="Subtotal">
                <span className="font-medium">
                  {formatPrice(getLineTotal({ product, quantity }))}
                </span>
              </ItemCell>
              <div className="flex items-center gap-3">
                <Link
                  to={{ pathname: PATHS.checkout, search: createSearchParams({ item: id }).toString() }}
                  aria-label={`Check out ${itemName(product, size)} only`}
                  className={`${pillButton} w-full lg:w-38`}
                >
                  Check Out
                </Link>
                <RemoveButton
                  label={`Remove ${itemName(product, size)} from cart`}
                  onClick={() => removeFromCart(id)}
                />
              </div>
            </li>
          ))}
        </ItemList>
      )}

      <div className="mt-16 lg:mt-24">
        <Recommendations excludeSlugs={cartLines.map(({ product }) => product.slug)} />
      </div>
    </PageShell>
  )
}
