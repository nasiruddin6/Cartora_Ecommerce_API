import { MapPin, Truck } from 'lucide-react'
import { Link, useLocation } from 'react-router'
import StatusBadge from '../../components/dashboard/StatusBadge'
import PageIntro from '../../components/layout/PageIntro'
import PageShell from '../../components/layout/PageShell'
import { pillButton } from '../../components/shop/styles'
import { useOrders } from '../../context/ordersContext'
import { DELIVERY_STATUSES } from '../../data/orders'
import { PATHS } from '../../routes/paths'
import { formatPrice } from '../../utils/pricing'

export default function DeliveriesPage() {
  const { deliveries } = useOrders()
  const placed = useLocation().state?.placed

  return (
    <PageShell>
      <PageIntro backTo={PATHS.dashboard} title="Request A Delivery" text="Send products to your friends and family, and track each delivery." />
      <div className="mx-auto max-w-250">
        <div className="mb-6 flex justify-end">
          <Link to={PATHS.newDelivery} className={`${pillButton} h-10 rounded-lg px-5`}>New Request</Link>
        </div>
        {placed && (
          <p role="status" className="mb-6 rounded-lg border border-brand/50 bg-brand/15 px-4 py-3 text-sm">
            Your request is saved on this device. Drivers cannot receive requests until deliveries are connected.
          </p>
        )}
        <ul className="space-y-5">
          {deliveries.map((delivery) => (
            <li key={delivery.id} className="flex flex-col gap-4 rounded-xl border border-white/25 bg-card/80 p-4 sm:flex-row sm:p-6">
              {delivery.image ? (
                <img src={delivery.image} alt="" className="size-24 shrink-0 rounded-sm object-cover" />
              ) : (
                <span aria-hidden="true" className="flex size-24 shrink-0 items-center justify-center rounded-sm bg-white/5">
                  <Truck className="size-10 text-brand-light" strokeWidth={1.5} />
                </span>
              )}
              <div className="min-w-0 flex-1 space-y-2">
                <h2 className="font-heading text-xl font-semibold">{delivery.recipient}</h2>
                <p className="flex items-center gap-1.5 text-sm text-white/65">
                  <MapPin aria-hidden="true" className="size-4" /> {delivery.location}
                </p>
                <p className="text-sm text-white/75">
                  {delivery.category} · {delivery.items} {delivery.items === 1 ? 'item' : 'items'}
                </p>
              </div>
              <div className="flex flex-col gap-2 sm:items-end">
                <div className="flex items-center gap-2">
                  {delivery.sample && <span className="text-xs text-white/40">Sample</span>}
                  <StatusBadge status={DELIVERY_STATUSES[delivery.status]} />
                </div>
                <p className="text-sm text-white/75">OTP: {delivery.otp ?? 'Pending'}</p>
                <p className="text-sm">Total: {formatPrice(delivery.total)}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </PageShell>
  )
}
