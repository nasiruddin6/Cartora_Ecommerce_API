import { useState } from 'react'
import { getTopRated } from '../../data/products'
import { PATHS } from '../../routes/paths'
import ProductSection from './ProductSection'

const SIZE = 4

/** Top rated products in stock, without the ones in `excludeSlugs`. */
export default function Recommendations({ excludeSlugs }) {
  // Chosen once, so cards do not jump while the shopper adds or removes items.
  const [products] = useState(() =>
    getTopRated()
      .filter(({ slug, stock }) => stock > 0 && !excludeSlugs.includes(slug))
      .slice(0, SIZE),
  )

  return <ProductSection title="You might like" products={products} viewAllTo={PATHS.topRated} />
}
