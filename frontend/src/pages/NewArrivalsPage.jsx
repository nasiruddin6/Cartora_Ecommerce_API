import { getNewArrivals } from '../data/products'
import ProductListPage from './ProductListPage'

export default function NewArrivalsPage() {
  return (
    <ProductListPage
      title="New Arrivals"
      text="The latest pieces from our vendors, newest first."
      products={getNewArrivals()}
    />
  )
}
