import { formatPrice } from '../../utils/pricing'

function Row({ label, children }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <dt className="text-sm text-brand-light">{label}</dt>
      <dd className="font-medium">{children}</dd>
    </div>
  )
}

export default function OrderTotals({ totals }) {
  const { subtotal, delivery, tip, discount, total } = totals

  return (
    <dl className="space-y-4">
      <Row label="Subtotal">{formatPrice(subtotal)}</Row>
      <hr className="border-white/70" />
      <Row label="Delivery Charge">{delivery > 0 ? formatPrice(delivery) : 'Free'}</Row>
      <Row label="Tips">{formatPrice(tip)}</Row>
      <Row label="Discount">
        <span className={discount > 0 ? 'text-green-500' : ''}>
          {discount > 0 && '−'}
          {formatPrice(discount)}
        </span>
      </Row>
      <hr className="border-white/70" />
      <div className="flex items-center justify-between gap-4 text-lg font-medium text-accent-light">
        <dt>Total:</dt>
        <dd>{formatPrice(total)}</dd>
      </div>
    </dl>
  )
}
