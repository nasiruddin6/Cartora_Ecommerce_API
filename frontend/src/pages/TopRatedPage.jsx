import { getTopRated } from '../data/products'
import ProductListPage from './ProductListPage'

export default function TopRatedPage() {
  return (
    <ProductListPage
      title="Top Rated"
      text="The products with the highest ratings from shoppers."
      products={getTopRated()}
    />
  )
}
