import { Eye, EyeOff, Palette, PenLine, Shapes, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { generatePath, Link, useNavigate, useParams } from 'react-router'
import RatingStars from '../../components/product/RatingStars'
import ConfirmModal from '../../components/ui/ConfirmModal'
import DetailCard from '../../components/vendor-portal/DetailCard'
import DetailsHeader from '../../components/vendor-portal/DetailsHeader'
import { actionButton, declineButton, vendorCard } from '../../components/vendor-portal/styles'
import VendorNotFound from '../../components/vendor-portal/VendorNotFound'
import { useVendor } from '../../context/vendorContext'
import { categoryLabel, imageSrc, isDiscountActive, LOW_STOCK, vendorSalePrice } from '../../data/vendorProducts'
import { PATHS } from '../../routes/paths'
import { formatDateTime, formatInputDate } from '../../utils/dates'
import { formatPrice } from '../../utils/pricing'

const stockText = (stock) => {
  if (stock === 0) return 'Out of stock'
  return stock <= LOW_STOCK ? `${stock} left (low)` : `${stock} in stock`
}

const discountText = (product) => {
  if (product.discount === 0) return 'None'
  const until = product.discountEnds ? `until ${formatInputDate(product.discountEnds)}` : 'no end date'
  return isDiscountActive(product) ? `${product.discount}% off, ${until}` : `${product.discount}% (ended ${formatInputDate(product.discountEnds)})`
}

function Gallery({ images, name }) {
  const [current, setCurrent] = useState(0)
  const shown = Math.min(current, images.length - 1)

  return (
    <div className="w-full max-w-90">
      <img src={imageSrc(images[shown])} alt={name} className="aspect-square w-full rounded-lg bg-white object-cover" />
      {images.length > 1 && (
        <ul className="mt-3 flex flex-wrap gap-2">
          {images.map((image, index) => (
            <li key={`${index}-${image.slice(-24)}`}>
              <button
                type="button"
                onClick={() => setCurrent(index)}
                aria-label={`Show photo ${index + 1}`}
                aria-current={index === shown}
                className={`block size-16 cursor-pointer overflow-hidden rounded-md border-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${index === shown ? 'border-brand-light' : 'border-transparent opacity-70 hover:opacity-100'}`}
              >
                <img src={imageSrc(image)} alt="" className="size-full bg-white object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default function VendorProductDetailsPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { getProduct, setProductHidden, deleteProduct } = useVendor()
  const [confirming, setConfirming] = useState(false)
  const product = getProduct(id)

  if (!product) return <VendorNotFound title="Product not found" backTo={PATHS.vendorProducts} />

  const discounted = isDiscountActive(product)

  return (
    <div>
      <DetailsHeader title="View Details" subtitle={`Added ${formatDateTime(product.createdAt)}`} backTo={PATHS.vendorProducts}>
        <button
          type="button"
          onClick={() => setProductHidden(product.id, !product.hidden)}
          className={`${actionButton} gap-2 border border-white/30 hover:bg-white/5`}
        >
          {product.hidden ? <Eye aria-hidden="true" className="size-4" /> : <EyeOff aria-hidden="true" className="size-4" />}
          {product.hidden ? 'Show in Shop' : 'Hide from Shop'}
        </button>
        <button type="button" onClick={() => setConfirming(true)} className={`${declineButton} gap-2`}>
          <Trash2 aria-hidden="true" className="size-4" />
          Delete
        </button>
        <Link to={generatePath(PATHS.vendorEditProduct, { id: product.id })} className={`${actionButton} gap-2 bg-brand hover:bg-brand-hover`}>
          <PenLine aria-hidden="true" className="size-4" />
          Edit
        </Link>
      </DetailsHeader>

      {product.hidden && (
        <p className="mb-5 flex items-center gap-2 rounded-lg border border-white/20 bg-white/5 px-4 py-3 text-sm text-white/80">
          <EyeOff aria-hidden="true" className="size-4 shrink-0" />
          Hidden from your shop. Shoppers will not see it until you show it again.
        </p>
      )}

      <div className="grid gap-8 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)]">
        <Gallery images={product.images} name={product.name} />

        <div className="min-w-0 space-y-6">
          <div>
            <h2 className="font-heading text-3xl font-semibold break-words lg:text-4xl">{product.name}</h2>
            <p className="mt-2 flex flex-wrap items-baseline gap-3">
              <span className="bg-linear-to-r from-brand-blue to-brand-light bg-clip-text font-heading text-3xl font-bold text-transparent">
                {formatPrice(vendorSalePrice(product))}
              </span>
              {discounted && (
                <>
                  <s className="text-white/50"><span className="sr-only">Original price </span>{formatPrice(product.price)}</s>
                  <span className="rounded-sm bg-accent/40 px-2 py-0.5 text-sm">{product.discount}% off</span>
                </>
              )}
            </p>
            {product.reviews > 0 ? (
              <p className="mt-2 flex items-center gap-2 text-sm text-white/70"><RatingStars rating={product.rating} />{product.rating} ({product.reviews} reviews)</p>
            ) : (
              <p className="mt-2 text-sm text-white/55">No reviews yet</p>
            )}
          </div>

          <section aria-labelledby="description-title" className={`${vendorCard} p-5 sm:p-6`}>
            <h3 id="description-title" className="mb-3 font-heading text-2xl font-semibold">Description</h3>
            <p className="leading-relaxed whitespace-pre-line text-white/80">{product.description}</p>
          </section>

          {(product.mixDesign || product.customDesign) && (
            <ul className="flex flex-wrap gap-x-6 gap-y-2 font-heading text-xl">
              {product.mixDesign && <li className="flex items-center gap-2"><Shapes aria-hidden="true" className="size-5 text-brand-light" />Mix Design Available</li>}
              {product.customDesign && <li className="flex items-center gap-2"><Palette aria-hidden="true" className="size-5 text-accent-light" />Custom Design Available</li>}
            </ul>
          )}

          <section aria-labelledby="sizes-title" className={`${vendorCard} p-5 sm:p-6`}>
            <h3 id="sizes-title" className="mb-3 font-heading text-2xl font-semibold">Sizes and Stock</h3>
            {product.sizes.length > 0 ? (
              <ul className="mb-4 flex flex-wrap gap-2">
                {product.sizes.map((size) => <li key={size} className="rounded-md border border-white/25 bg-white/5 px-3 py-1.5 text-sm">{size}</li>)}
              </ul>
            ) : (
              <p className="mb-4 text-white/70">One size</p>
            )}
            <p className={product.stock === 0 ? 'text-[#ff7d9d]' : product.stock <= LOW_STOCK ? 'text-amber-200' : 'text-emerald-300'}>
              {stockText(product.stock)}
            </p>
          </section>

          <DetailCard
            title="Product Details"
            rows={[
              ['Category', categoryLabel(product.category)],
              ['Weight', `${product.weight.toLocaleString('en-US')} g`],
              ['Price', formatPrice(product.price)],
              ['Discount', discountText(product)],
              ['Photos', product.images.length],
              ['In Shop', product.hidden ? 'Hidden' : 'Visible'],
            ]}
          />
        </div>
      </div>

      <ConfirmModal
        open={confirming}
        onClose={() => setConfirming(false)}
        title="Delete Product"
        text={`Delete “${product.name}” from your shop? This cannot be undone.`}
        confirmLabel="Delete"
        tone="danger"
        onConfirm={() => {
          if (deleteProduct(product.id)) navigate(PATHS.vendorProducts, { replace: true })
          setConfirming(false)
        }}
      />
    </div>
  )
}
