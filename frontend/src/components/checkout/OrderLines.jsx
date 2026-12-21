import { formatPrice, getLineTotal } from '../../utils/pricing'

export default function OrderLines({ lines }) {
  return (
    <ul className="space-y-3">
      {lines.map(({ id, product, size, quantity }) => (
        <li key={id} className="flex items-center gap-3 text-sm">
          <img src={product.image} alt="" className="size-13 shrink-0 rounded-full object-cover" />
          <span className="text-white/75">
            {product.name} <span className="whitespace-nowrap">x{quantity}</span>
            {size && <span className="block text-xs text-white/55">Size {size}</span>}
          </span>
          <span className="ml-auto font-medium">
            {formatPrice(getLineTotal({ product, quantity }))}
          </span>
        </li>
      ))}
    </ul>
  )
}
