import { generatePath, Link } from 'react-router'
import { getProduct } from '../../data/products'
import { PATHS } from '../../routes/paths'
import { formatPrice, getLineTotal, getSalePrice } from '../../utils/pricing'
import VendorBadge from '../product/VendorBadge'
import StatusBadge from './StatusBadge'

/** One order item: product, price, status, OTP, total and its actions. */
export default function OrderCard({ line, status, children }) {
  const product = { ...getProduct(line.slug), price: line.price, discount: line.discount }

  return (
    <li className="flex flex-col gap-4 rounded-xl border border-white/25 bg-card/80 p-4 sm:flex-row sm:p-6">
      <img src={product.image} alt="" className="size-28 shrink-0 rounded-sm object-cover sm:size-32" />
      <div className="min-w-0 flex-1 space-y-2">
        <h3 className="font-heading text-xl font-semibold lg:text-2xl">
          <Link
            to={generatePath(PATHS.orderDetails, { id: line.id })}
            className="rounded-sm transition-colors duration-200 hover:text-brand-light focus-visible:outline-2 focus-visible:outline-brand"
          >
            {product.name}
          </Link>
        </h3>
        <VendorBadge vendor={product.vendor} />
        <p className="text-sm">{formatPrice(getSalePrice(product))}</p>
        <p className="text-sm text-white/70">
          Qty: {line.quantity}
          {line.size && <> · Size {line.size}</>}
        </p>
      </div>
      <div className="flex flex-col gap-3 sm:items-end">
        <div className="flex flex-wrap items-center gap-2 sm:justify-end">
          {line.sample && <span className="text-xs text-white/40">Sample</span>}
          <StatusBadge status={status} />
        </div>
        <p className="text-sm text-white/75">Order {line.orderNumber}</p>
        <p className="text-sm text-white/75">OTP: {line.otp ?? 'Pending'}</p>
        <p className="text-sm">Total: {formatPrice(getLineTotal({ product, quantity: line.quantity }))}</p>
        {children && <div className="mt-auto flex flex-wrap gap-2 sm:justify-end">{children}</div>}
      </div>
    </li>
  )
}
