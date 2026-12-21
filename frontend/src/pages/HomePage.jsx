import { useOutletContext, useSearchParams } from 'react-router'
import hotDealsImage from '../assets/images/banners/hot-deals.webp'
import newArrivalsImage from '../assets/images/banners/new-arrivals.webp'
import topProductsImage from '../assets/images/banners/top-products.webp'
import topVendorsImage from '../assets/images/banners/top-vendors.webp'
import CategoryStrip from '../components/home/CategoryStrip'
import CategoryTabs from '../components/home/CategoryTabs'
import HeroCarousel from '../components/home/HeroCarousel'
import PromoBanner from '../components/home/PromoBanner'
import ProductSection from '../components/product/ProductSection'
import QuickActions from '../components/support/QuickActions'
import SearchBar from '../components/ui/SearchBar'
import { CATEGORIES } from '../data/categories'
import { getByCategory, getHotDeals, getTopRated, searchProducts } from '../data/products'
import { PATHS } from '../routes/paths'

const SECTION_SIZE = 4

export default function HomePage() {
  const { openSupport } = useOutletContext()
  const [searchParams, setSearchParams] = useSearchParams()

  // The URL holds the filter, so results can be shared and the back button works.
  const query = searchParams.get('q')?.trim() ?? ''
  const category = CATEGORIES.find(({ slug }) => slug === searchParams.get('category'))

  const handleSearch = (nextQuery) =>
    setSearchParams(nextQuery ? { q: nextQuery } : {}, { preventScrollReset: true })

  let results = null
  if (query) results = { title: `Results for “${query}”`, products: searchProducts(query) }
  else if (category) results = { title: category.label, products: getByCategory(category.slug) }

  return (
    <div className="page-glow bg-auth px-4 pt-6 pb-16 sm:px-6 lg:px-8 lg:pt-8 lg:pb-20">
      <div className="mx-auto max-w-330">
        <SearchBar key={query} defaultValue={query} onSearch={handleSearch} />

        <div className="mt-6 lg:mt-8">
          <CategoryTabs active={query ? null : (category?.slug ?? '')} />
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 lg:mt-8 lg:grid-cols-[312fr_650fr_312fr] lg:gap-6">
          <div className="order-first col-span-2 lg:order-none lg:col-span-1 lg:col-start-2 lg:row-start-1">
            <HeroCarousel />
          </div>
          <div className="flex flex-col gap-3 lg:col-start-1 lg:row-start-1">
            <PromoBanner title="Top Vendors" to={PATHS.vendors} image={topVendorsImage} />
            <PromoBanner title="Top Products" to={PATHS.topProducts} image={topProductsImage} />
          </div>
          <div className="flex flex-col gap-3 lg:col-start-3 lg:row-start-1">
            <PromoBanner title="Hot Deals" to={PATHS.hotDeals} image={hotDealsImage} />
            <PromoBanner title="New Arrivals" to={PATHS.newArrivals} image={newArrivalsImage} />
          </div>
        </div>

        <div className="mt-12 lg:mt-20">
          <CategoryStrip />
        </div>

        <div className="mt-12 space-y-14 lg:mt-14">
          {results ? (
            <ProductSection {...results} viewAllTo={PATHS.home} viewAllLabel="Clear" />
          ) : (
            <>
              <ProductSection
                title="Hot Deals"
                products={getHotDeals().slice(0, SECTION_SIZE)}
                viewAllTo={PATHS.hotDeals}
              />
              <ProductSection
                title="Top Rated"
                products={getTopRated().slice(0, SECTION_SIZE)}
                viewAllTo={PATHS.topRated}
              />
            </>
          )}
        </div>
      </div>
      <QuickActions onOpenSupport={openSupport} />
    </div>
  )
}
