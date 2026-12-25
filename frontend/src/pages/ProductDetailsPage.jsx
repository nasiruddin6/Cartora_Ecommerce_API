import { useState } from 'react'
import {
  Heart,
  MessageCircle,
  Palette,
  Ruler,
  ShoppingBag,
  Tag,
} from 'lucide-react'
import { createSearchParams, generatePath, Link, useNavigate, useParams } from 'react-router'
import EventModal from '../components/details/EventModal'
import Panel from '../components/details/Panel'
import SizeGuideModal from '../components/details/SizeGuideModal'
import SizePicker from '../components/details/SizePicker'
import PageHeader from '../components/layout/PageHeader'
import PageShell from '../components/layout/PageShell'
import RatingStars from '../components/product/RatingStars'
import Recommendations from '../components/product/Recommendations'
import StockBadge from '../components/product/StockBadge'
import QuantityStepper from '../components/shop/QuantityStepper'
import { gradientButton, outlineButton } from '../components/shop/styles'
import ConfirmModal from '../components/ui/ConfirmModal'
import TextLink from '../components/ui/TextLink'
import { useShop } from '../context/shopContext'
import { getProduct } from '../data/products'
import { PATHS } from '../routes/paths'
import { formatPrice, getSalePrice } from '../utils/pricing'
import MessagePage from './MessagePage'

const secondaryButton =
  'inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-white/10 text-sm transition-colors duration-200 hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'

function ProductDetails({ product }) {
  const { slug, name, vendor, image, price, discount, rating, reviews, stock, sizes } = product
  const navigate = useNavigate()
  const { isInWishlist, toggleWishlist, getAvailable, addToCart } = useShop()
  const [size, setSize] = useState(null)
  const [sizeError, setSizeError] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [openModal, setOpenModal] = useState(null)
  const [notice, setNotice] = useState(null)

  const available = getAvailable(slug)
  const shownQuantity = Math.max(1, Math.min(quantity, available))
  const salePrice = getSalePrice(product)
  const saved = isInWishlist(slug)
  const conversationPath = {
    pathname: generatePath(PATHS.conversation, { slug: vendor.slug }),
    search: createSearchParams({ product: slug }).toString(),
  }

  const handleAddToCart = () => {
    if (sizes.length > 0 && !size) {
      setSizeError('Select a size first.')
      document.querySelector('input[name="size"]')?.focus()
      return
    }
    addToCart(slug, { size, quantity: shownQuantity })
    setQuantity(1)
    setNotice({ text: `Added ${shownQuantity} to your cart.`, to: PATHS.cart, link: 'View cart' })
  }

  let cartLabel = `Add to Cart - ${formatPrice(salePrice * shownQuantity)}`
  if (stock === 0) cartLabel = 'Out of Stock'
  else if (available === 0) cartLabel = 'All available stock is in your cart'

  return (
    <>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1fr)] lg:gap-10">
        <div className="lg:sticky lg:top-6 lg:self-start">
          <div className="relative overflow-hidden rounded-lg bg-white">
            <img src={image} alt={name} width="600" height="600" className="aspect-square w-full object-cover" />
            {product.customizable && (
              <span className="absolute top-4 right-4 rounded-sm bg-[#4457ff] px-3 py-1 text-sm">
                Mix Design
              </span>
            )}
          </div>
          <div className="mt-5 grid gap-3">
            <button
              type="button"
              onClick={() => toggleWishlist(slug)}
              aria-pressed={saved}
              className="inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-xl bg-brand font-medium transition-colors duration-200 hover:bg-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              <Heart aria-hidden="true" className={`size-5 ${saved ? 'fill-current' : ''}`} />
              {saved ? 'Saved to Wishlist' : 'Add to Wishlist'}
            </button>
            <button
              type="button"
              onClick={() => setOpenModal('event')}
              className="h-12 cursor-pointer rounded-xl border border-brand font-medium text-brand-light transition-colors duration-200 hover:bg-brand hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              Add to Event
            </button>
          </div>
        </div>

        <div className="space-y-5">
          <div>
            <h1 className="font-heading text-4xl font-semibold lg:text-5xl">{name}</h1>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <p className="flex items-center gap-2 text-sm">
                <RatingStars rating={rating} />
                <TextLink to={generatePath(PATHS.productReviews, { slug })}>
                  {reviews} Reviews
                </TextLink>
              </p>
              <StockBadge stock={stock} />
            </div>
          </div>

          <Link
            to={generatePath(PATHS.vendor, { slug: vendor.slug })}
            className="flex items-center gap-4 rounded-2xl border border-accent/70 bg-[#1b0326]/55 p-4 transition-colors duration-200 hover:border-accent-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            <img src={vendor.image} alt="" className="size-12 shrink-0 rounded-full object-cover" />
            <span>
              <span className="block font-medium">{vendor.name}</span>
              <span className="mt-1 line-clamp-2 block text-sm text-white/60">{vendor.bio}</span>
            </span>
          </Link>

          <div className="space-y-2">
            {discount > 0 && (
              <p className="inline-flex items-center gap-1.5 rounded-full bg-[#c400e0] px-3 py-1 text-sm">
                <Tag aria-hidden="true" className="size-4" />
                {discount}% Off
              </p>
            )}
            <p className="flex items-baseline gap-3">
              {discount > 0 && (
                <s className="text-lg text-white/50">
                  <span className="sr-only">Original price </span>
                  {formatPrice(price)}
                </s>
              )}
              <span className="text-3xl font-semibold text-brand-light">{formatPrice(salePrice)}</span>
            </p>
            {product.weight && <p className="text-sm text-white/55">Weight: {product.weight}</p>}
          </div>

          {product.customizable && (
            <Panel title="Mix Design Available" icon={Palette}>
              <p className="text-sm text-white/70">
                Combine elements from this product and others by the same vendor to create your own
                style.
              </p>
              <Link
                to={{
                  pathname: generatePath(PATHS.customDesignRequest, { slug }),
                  search: '?mix=1',
                }}
                className={`${outlineButton} mt-4 h-11 w-full text-sm`}
              >
                Start Mix Design
              </Link>
            </Panel>
          )}

          <Panel title="Description">
            <p className="text-sm leading-relaxed text-white/70">{product.description}</p>
          </Panel>

          <Panel>
            <div className="space-y-5">
              {sizes.length > 0 && (
                <SizePicker
                  sizes={sizes}
                  value={size}
                  onChange={(next) => {
                    setSize(next)
                    setSizeError('')
                  }}
                  error={sizeError}
                />
              )}
              <div>
                <h2 className="mb-3 font-heading text-xl font-semibold lg:text-2xl">Quantity</h2>
                <QuantityStepper
                  name={name}
                  value={shownQuantity}
                  max={Math.max(1, available)}
                  onChange={setQuantity}
                />
              </div>
            </div>
          </Panel>

          <div>
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={available === 0}
              className={`${gradientButton} h-13 w-full`}
            >
              <ShoppingBag aria-hidden="true" className="size-5" />
              {cartLabel}
            </button>
            <p aria-live="polite" className="mt-2 min-h-6 text-center text-sm text-white/75">
              {notice && (
                <>
                  {notice.text} {notice.to && <TextLink to={notice.to}>{notice.link}</TextLink>}
                </>
              )}
            </p>
          </div>

          <div className={`grid gap-3 ${sizes.length > 0 ? 'grid-cols-2' : ''}`}>
            <Link to={conversationPath} className={secondaryButton}>
              <MessageCircle aria-hidden="true" className="size-4" />
              Chat with Vendor
            </Link>
            {sizes.length > 0 && (
              <button type="button" onClick={() => setOpenModal('sizes')} className={secondaryButton}>
                <Ruler aria-hidden="true" className="size-4" />
                Size Guide
              </button>
            )}
          </div>

          {product.customizable && (
            <Panel
              title="Custom Design Feature"
              titleClass="bg-linear-to-r from-brand-blue to-accent-light bg-clip-text text-transparent"
            >
              <p className="text-sm text-white/70">
                Want something made just for you? Share your idea and measurements with the vendor,
                who will review it and send you a price.
              </p>
              <button
                type="button"
                onClick={() => setOpenModal('custom')}
                className={`${outlineButton} mt-4 h-11 w-full text-sm`}
              >
                Custom Design
              </button>
            </Panel>
          )}
        </div>
      </div>

      <div className="mt-16 lg:mt-24">
        <Recommendations excludeSlugs={[slug]} />
      </div>

      <SizeGuideModal open={openModal === 'sizes'} onClose={() => setOpenModal(null)} kind={product.sizeKind} />
      <EventModal
        open={openModal === 'event'}
        onClose={() => setOpenModal(null)}
        product={product}
        onAdded={(event) =>
          setNotice({ text: `Added to “${event.title}”.` })
        }
      />
      <ConfirmModal
        open={openModal === 'custom'}
        onClose={() => setOpenModal(null)}
        title="Custom Design"
        text="You will go to this vendor’s inbox to discuss your custom design."
        confirmLabel="Proceed"
        onConfirm={() => navigate(conversationPath)}
      />
    </>
  )
}

export default function ProductDetailsPage() {
  const { slug } = useParams()
  const product = getProduct(slug)

  if (!product) {
    return <MessagePage title="Product not found" text="This product does not exist." />
  }

  return (
    <PageShell>
      <PageHeader title="View Details" backTo={PATHS.home} as="p" />
      {/* Keyed so that size, quantity and notices reset when another product opens. */}
      <ProductDetails key={slug} product={product} />
    </PageShell>
  )
}
