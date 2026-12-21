import DealsBanner from '../components/checkout/DealsBanner'
import { pillButton } from '../components/shop/styles'
import { getHotDeals } from '../data/products'
import ProductListPage from './ProductListPage'

const SECTION_ID = 'deals'

// A hash link would be reset by the router's scroll restoration, so scroll directly.
const showDeals = () => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  document.getElementById(SECTION_ID).scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' })
}

export default function HotDealsPage() {
  return (
    <ProductListPage
      title="Hot Deals"
      products={getHotDeals().toSorted((a, b) => b.discount - a.discount)}
      sectionId={SECTION_ID}
      banner={
        <DealsBanner
          action={
            <button type="button" onClick={showDeals} className={`${pillButton} mt-7 w-56`}>
              Enjoy Big Savings
            </button>
          }
        />
      }
    />
  )
}
