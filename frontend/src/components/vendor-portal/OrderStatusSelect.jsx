import { ChevronDown } from 'lucide-react'
import { nextSteps, orderStatus } from '../../data/vendorPortal'
import StatusBadge from '../dashboard/StatusBadge'

/** A dropdown of the steps the vendor may set next, or a plain badge when it is out of their hands. */
export default function OrderStatusSelect({ order, onChange }) {
  const status = orderStatus(order)
  const steps = nextSteps(order)
  if (steps.length === 0) return <StatusBadge status={status} />

  const labelOf = (step) => orderStatus({ ...order, status: step }).label
  return (
    <div className="relative inline-block">
      <select
        aria-label={`Status of order ${order.orderNumber}`}
        value={order.status}
        onChange={(event) => onChange(event.target.value)}
        className={`h-8 cursor-pointer appearance-none rounded-sm pr-7 pl-3 text-xs outline-none focus-visible:outline-2 focus-visible:outline-brand *:bg-field *:text-white ${status.style}`}
      >
        <option value={order.status}>{status.label}</option>
        {steps.map((step) => <option key={step} value={step}>{labelOf(step)}</option>)}
      </select>
      <ChevronDown aria-hidden="true" className="pointer-events-none absolute top-1/2 right-2 size-3.5 -translate-y-1/2" />
    </div>
  )
}
