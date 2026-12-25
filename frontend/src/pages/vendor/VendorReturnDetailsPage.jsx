import { useState } from 'react'
import { useParams } from 'react-router'
import ReportModal from '../../components/dashboard/ReportModal'
import StatusBadge from '../../components/dashboard/StatusBadge'
import ConfirmModal from '../../components/ui/ConfirmModal'
import ChatButton from '../../components/vendor-portal/ChatButton'
import DetailCard from '../../components/vendor-portal/DetailCard'
import DetailsHeader from '../../components/vendor-portal/DetailsHeader'
import ReasonModal from '../../components/vendor-portal/ReasonModal'
import { acceptButton, actionButton, declineButton } from '../../components/vendor-portal/styles'
import VendorNotFound from '../../components/vendor-portal/VendorNotFound'
import { useVendor } from '../../context/vendorContext'
import { getProduct } from '../../data/products'
import { RETURN_STATUSES } from '../../data/vendorPortal'
import { PATHS } from '../../routes/paths'
import { formatDateTime } from '../../utils/dates'
import { formatPrice, getSalePrice } from '../../utils/pricing'

const backTo = `${PATHS.vendorOrders}?tab=returns`

function ReasonCard({ title, children }) {
  return (
    <section className="rounded-xl border border-white/40 bg-linear-to-b from-[#2a0a45]/70 to-[#1b0326]/70 p-5">
      <h2 className="text-lg font-medium">{title}</h2>
      <div className="mt-3 text-sm leading-relaxed text-white/80">{children}</div>
    </section>
  )
}

/** One return request: accept or decline it, confirm the item came back, or report a problem. */
export default function VendorReturnDetailsPage() {
  const { id } = useParams()
  const { getOrder, acceptReturn, declineReturn, receiveReturn, reportReturn } = useVendor()
  const [openModal, setOpenModal] = useState(null)
  const order = getOrder(id)

  if (!order?.return) return <VendorNotFound title="Return not found" backTo={backTo} />

  const { return: request } = order
  const close = () => setOpenModal(null)

  return (
    <div>
      <DetailsHeader title={`Return for ${order.orderNumber}`} subtitle={`Requested ${formatDateTime(request.requestedAt)}`} backTo={backTo}>
        <StatusBadge status={RETURN_STATUSES[request.status]} />
        {request.status === 'requested' && (
          <>
            <button type="button" onClick={() => setOpenModal('accept')} className={acceptButton}>Accept</button>
            <button type="button" onClick={() => setOpenModal('decline')} className={declineButton}>Decline</button>
          </>
        )}
        {request.status === 'accepted' && (
          <button type="button" onClick={() => setOpenModal('receive')} className={`${actionButton} bg-brand hover:bg-brand-hover`}>Mark as Received</button>
        )}
        {request.status === 'returned' && !request.report && (
          <button type="button" onClick={() => setOpenModal('report')} className={`${actionButton} bg-danger hover:bg-[#d61f52]`}>Report a Problem</button>
        )}
        <ChatButton customer={order.customer} />
      </DetailsHeader>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,320px)_1fr]">
        <div className="space-y-4">
          {order.items.map((item) => {
            const product = getProduct(item.slug)
            return (
              <figure key={`${item.slug}-${item.size}`}>
                <img src={product?.image} alt={product?.name ?? ''} className="aspect-square w-full rounded-lg bg-white object-cover" />
                <figcaption className="mt-2 text-sm text-white/70">
                  {product?.name} · {item.size ? `Size ${item.size} · ` : ''}{item.quantity} × {formatPrice(getSalePrice(item))}
                </figcaption>
              </figure>
            )
          })}
        </div>
        <div className="space-y-6">
          <ReasonCard title="Customer’s Reason">
            <p>{request.reason}</p>
            {request.images?.length > 0 && (
              <ul className="mt-4 flex flex-wrap gap-3">
                {request.images.map((src, index) => (
                  <li key={src}><img src={src} alt={`Customer photo ${index + 1}`} className="size-24 rounded-md object-cover" /></li>
                ))}
              </ul>
            )}
          </ReasonCard>
          {request.declineReason && (
            <ReasonCard title="Your Reason for Declining">
              <p>{request.declineReason}</p>
            </ReasonCard>
          )}
          {request.status === 'accepted' && (
            <p className="rounded-lg bg-white/5 px-4 py-3 text-sm text-white/70">
              A driver collects the item from {order.customer.name}. Mark it as received once it reaches your showroom.
            </p>
          )}
          {request.report && (
            <ReasonCard title="Your Report">
              <p>{request.report.reason}</p>
              <p className="mt-3 text-xs text-white/50">Saved here only: reports are not sent to the Cartora team until they are connected.</p>
            </ReasonCard>
          )}
          <DetailCard title="Customer" rows={[['Full Name', order.customer.name], ['Phone', order.customer.phone], ['Email', order.customer.email]]} />
        </div>
      </div>

      <ConfirmModal
        open={openModal === 'accept'}
        onClose={close}
        title="Accept Return"
        text={`A driver will collect the item from ${order.customer.name}, and the refund follows once you receive it.`}
        confirmLabel="Accept"
        onConfirm={() => {
          acceptReturn(order.id)
          close()
        }}
      />
      <ReasonModal
        open={openModal === 'decline'}
        onClose={close}
        text="Tell the customer why you are declining this return request."
        onSubmit={(reason) => declineReturn(order.id, reason)}
      />
      <ConfirmModal
        open={openModal === 'receive'}
        onClose={close}
        title="Item Received?"
        text="Confirm only when the returned item is in your hands."
        confirmLabel="Yes, Received"
        onConfirm={() => {
          receiveReturn(order.id)
          close()
        }}
      />
      <ReportModal
        open={openModal === 'report'}
        onClose={close}
        text="For example, the item came back used or damaged. Reports are not sent yet."
        onSubmit={(report) => reportReturn(order.id, report)}
      />
    </div>
  )
}
