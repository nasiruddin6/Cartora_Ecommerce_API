import { generatePath, Link } from 'react-router'
import { PATHS } from '../../routes/paths'
import VendorBadge from '../product/VendorBadge'

export default function ItemProduct({ product, size }) {
  return (
    <div className="flex items-center gap-4 pr-10 lg:gap-5 lg:pr-0">
      <img src={product.image} alt="" className="size-20 shrink-0 object-cover lg:size-25" />
      <div className="space-y-2">
        <Link
          to={generatePath(PATHS.product, { slug: product.slug })}
          className="block rounded-sm transition-colors duration-200 hover:text-brand-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          {product.name}
        </Link>
        {size && <p className="text-sm text-white/70">Size {size}</p>}
        <VendorBadge vendor={product.vendor} />
      </div>
    </div>
  )
}
