import { useState } from 'react'
import { Tag } from 'lucide-react'
import { generatePath, Link, useNavigate, useParams } from 'react-router'
import ReportModal from '../../components/dashboard/ReportModal'
import StatusBadge from '../../components/dashboard/StatusBadge'
import PageHeader from '../../components/layout/PageHeader'
import PageShell from '../../components/layout/PageShell'
import RatingStars from '../../components/product/RatingStars'
import { pillButton } from '../../components/shop/styles'
import ConfirmModal from '../../components/ui/ConfirmModal'
import Modal from '../../components/ui/Modal'
import { useOrders } from '../../context/ordersContext'
import { useShop } from '../../context/shopContext'
import { NON_RETURNABLE, ORDER_STATUSES, RETURN_DAYS, RETURN_STATUSES } from '../../data/orders'
import { getProduct } from '../../data/products'
import { PATHS } from '../../routes/paths'
import { formatDateTime } from '../../utils/dates'
import { formatPrice, getLineTotal, getSalePrice } from '../../utils/pricing'
import MessagePage from '../MessagePage'

const actionStyle = `${pillButton} h-12 w-full rounded-xl text-base`
const outlineStyle =
  'inline-flex h-12 w-full cursor-pointer items-center justify-center rounded-xl border border-brand font-medium text-brand-light transition-colors duration-200 hover:bg-brand hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'

/** Why a return cannot be requested, or '' when it can. */
const returnBlock = (line, product) => {
  if (line.status !== 'completed' || !line.deliveredAt) return 'Returns open once the order is delivered.'
  if (product.categories.some((category) => NON_RETURNABLE.includes(category))) {
    return 'This product cannot be returned under the return policy.'
  }
  const days = (Date.now() - line.deliveredAt) / (24 * 60 * 60_000)
  return days > RETURN_DAYS ? `The ${RETURN_DAYS}-day return period has ended.` : ''
}

export default function OrderDetailsPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { getOrder, confirmReturnPickup } = useOrders()
  const { addToCart, getAvailable } = useShop()
  const [openModal, setOpenModal] = useState(null)
  const [notice, setNotice] = useState('')
  const line = getOrder(id)

  if (!line) return <MessagePage title="Order not found" text="This order does not exist." />

  const catalog = getProduct(line.slug)
  const product = { ...catalog, price: line.price, discount: line.discount }
  const status = line.return ? RETURN_STATUSES[line.return.status] : ORDER_STATUSES[line.status]
  const blocked = returnBlock(line, product)
  const canBuyAgain = getAvailable(line.slug) > 0

  const buyAgain = () => {
    addToCart(line.slug, { size: line.size, quantity: 1 })
    navigate(PATHS.cart)
  }

  return (
    <PageShell>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <PageHeader title="View Details" backTo={PATHS.dashboard} as="p" />
        <StatusBadge status={status} />
      </div>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1fr)] lg:gap-10">
        <div className="relative self-start overflow-hidden rounded-lg bg-white">
          <img src={product.image} alt={product.name} className="aspect-square w-full object-cover" />
          {product.customizable && (
            <span className="absolute top-4 right-4 rounded-sm bg-[#4457ff] px-3 py-1 text-sm">Mix Design</span>
          )}
        </div>
        <div className="space-y-5">
          <div>
            <h1 className="font-heading text-4xl font-semibold lg:text-5xl">
              <Link to={generatePath(PATHS.product, { slug: line.slug })} className="rounded-sm hover:text-brand-light focus-visible:outline-2 focus-visible:outline-brand">
                {product.name}
              </Link>
            </h1>
            <p className="mt-2 flex items-center gap-2 text-sm text-white/70">
              <RatingStars rating={product.rating} /> {product.reviews} Reviews
            </p>
          </div>
          <div className="flex items-center gap-4 rounded-2xl border border-accent/70 bg-[#1b0326]/55 p-4">
            <img src={product.vendor.image} alt="" className="size-12 shrink-0 rounded-full object-cover" />
            <span>
              <span className="block font-medium">{product.vendor.name}</span>
              <span className="mt-1 line-clamp-2 block text-sm text-white/60">{product.vendor.bio}</span>
            </span>
          </div>
          <div className="space-y-2">
            {product.discount > 0 && (
              <p className="inline-flex items-center gap-1.5 rounded-full bg-[#c400e0] px-3 py-1 text-sm">
                <Tag aria-hidden="true" className="size-4" /> {product.discount}% Off
              </p>
            )}
            <p className="flex items-baseline gap-3">
              {product.discount > 0 && <s className="text-lg text-white/50"><span className="sr-only">Original price </span>{formatPrice(product.price)}</s>}
              <span className="text-3xl font-semibold text-brand-light">{formatPrice(getSalePrice(product))}</span>
            </p>
          </div>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
            {line.size && <><dt className="text-white/60">Size</dt><dd>{line.size}</dd></>}
            <dt className="text-white/60">Qty</dt><dd>{line.quantity}</dd>
            <dt className="text-white/60">Order</dt><dd>{line.orderNumber}</dd>
            <dt className="text-white/60">Placed</dt><dd>{formatDateTime(line.placedAt)}</dd>
            <dt className="text-white/60">Method</dt><dd>{line.method === 'pickup' ? 'Pick up' : 'Delivery'}</dd>
            <dt className="text-white/60">OTP</dt><dd>{line.otp ?? 'Pending'}</dd>
          </dl>
          <p className="rounded-xl border border-brand-blue/60 py-3 text-center text-sm">
            Total Price: {formatPrice(getLineTotal({ product, quantity: line.quantity }))}
          </p>

          {line.return ? (
            <div className="space-y-3">
              <p className="text-sm text-white/70">Your reason: {line.return.reason}</p>
              {line.return.status === 'accepted' && (
                <button type="button" onClick={() => setOpenModal('pickup')} className={actionStyle}>Confirm Picked Up</button>
              )}
              {line.return.status === 'declined' && (
                <div className="grid grid-cols-2 gap-3">
                  <button type="button" onClick={() => setOpenModal('report')} className={actionStyle}>Report</button>
                  <button type="button" onClick={() => setOpenModal('reason')} className={outlineStyle}>View Reason</button>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              <button type="button" onClick={buyAgain} disabled={!canBuyAgain} className={actionStyle}>
                {canBuyAgain ? 'Buy Again' : 'Out of Stock'}
              </button>
              {blocked ? (
                line.status === 'completed' && <p className="text-center text-sm text-white/50">{blocked}</p>
              ) : (
                <Link to={generatePath(PATHS.returnRequest, { id: line.id })} className={outlineStyle}>Request a Return</Link>
              )}
            </div>
          )}
          {notice && <p role="status" className="text-center text-sm text-white/75">{notice}</p>}
        </div>
      </div>

      <ConfirmModal
        open={openModal === 'pickup'}
        onClose={() => setOpenModal(null)}
        title="Confirm Picked Up"
        text="Confirm that the driver has collected the item you are returning."
        confirmLabel="Confirm"
        onConfirm={() => {
          // TODO: send the confirmation to the returns API.
          confirmReturnPickup(line.id)
          setOpenModal(null)
        }}
      />
      <Modal open={openModal === 'reason'} onClose={() => setOpenModal(null)} title="Reason">
        <p className="mt-5 text-center text-white/75">{line.return?.declineReason ?? 'The vendor did not give a reason.'}</p>
      </Modal>
      <ReportModal
        open={openModal === 'report'}
        onClose={() => setOpenModal(null)}
        onSubmit={() => setNotice('Reports are not sent yet, because the support system is not connected.')}
      />
    </PageShell>
  )
}
