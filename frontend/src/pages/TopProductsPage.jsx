import { getTopProducts } from '../data/products'
import ProductListPage from './ProductListPage'

export default function TopProductsPage() {
  return (
    <ProductListPage
      title="Browse Our Top Products"
      text="The products shoppers review most, from every vendor on Cartora."
      sectionTitle="Top Products"
      products={getTopProducts()}
    />
  )
}
