import { ChevronDown } from 'lucide-react'
import { ORDER_STATUSES } from '../../data/orders'
import { VENDOR_ORDER_STEPS } from '../../data/vendorPortal'
import StatusBadge from '../dashboard/StatusBadge'

const STYLES = {
  placed: 'bg-amber-400/15 text-amber-300',
  ready: 'bg-brand/25 text-[#c99bff]',
  picked: 'bg-brand-blue/20 text-[#9cc3ff]',
}

/** Lets the vendor move an order to a later step. Completed orders show a plain badge. */
export default function OrderStatusSelect({ order, onChange }) {
  if (order.status === 'completed') return <StatusBadge status={ORDER_STATUSES.completed} />

  const steps = VENDOR_ORDER_STEPS.slice(VENDOR_ORDER_STEPS.indexOf(order.status))
  return (
    <div className="relative inline-block">
      <select
        aria-label={`Status of order ${order.orderNumber}`}
        value={order.status}
        onChange={(event) => onChange(event.target.value)}
        className={`h-8 cursor-pointer appearance-none rounded-sm pr-7 pl-3 text-xs outline-none focus-visible:outline-2 focus-visible:outline-brand *:bg-field *:text-white ${STYLES[order.status]}`}
      >
        {steps.map((step) => <option key={step} value={step}>{ORDER_STATUSES[step].label}</option>)}
      </select>
      <ChevronDown aria-hidden="true" className="pointer-events-none absolute top-1/2 right-2 size-3.5 -translate-y-1/2" />
    </div>
  )
}
