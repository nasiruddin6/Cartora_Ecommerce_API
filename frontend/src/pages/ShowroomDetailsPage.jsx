import { generatePath, useOutletContext, useParams, useSearchParams } from 'react-router'
import TextLink from '../components/ui/TextLink'
import PageShell from '../components/layout/PageShell'
import CategoryTabs from '../components/product/CategoryTabs'
import ProductSection from '../components/product/ProductSection'
import ShowroomLocation from '../components/showroom/ShowroomLocation'
import BackButton from '../components/ui/BackButton'
import SearchBar from '../components/ui/SearchBar'
import { CATEGORIES } from '../data/categories'
import { getByCategory, getByVendor, searchProducts } from '../data/products'
import { getShowroom } from '../data/showrooms'
import { PATHS } from '../routes/paths'
import MessagePage from './MessagePage'

export default function ShowroomDetailsPage() {
  const { slug } = useParams()
  const { openSupport } = useOutletContext()
  const [searchParams, setSearchParams] = useSearchParams()
  const showroom = getShowroom(slug)

  if (!showroom) {
    return <MessagePage title="Showroom not found" text="This showroom does not exist." />
  }

  const { vendor } = showroom
  const allProducts = getByVendor(vendor.slug)
  const categories = CATEGORIES.filter(
    (category) => getByCategory(category.slug, allProducts).length > 0,
  )

  const query = searchParams.get('q')?.trim() ?? ''
  const category = categories.find((item) => item.slug === searchParams.get('category'))

  let section = { title: 'All Products', products: allProducts }
  if (query) {
    section = {
      title: `Results for “${query}”`,
      products: searchProducts(query, allProducts),
      clearable: true,
    }
  } else if (category) {
    section = {
      title: category.label,
      products: getByCategory(category.slug, allProducts),
      clearable: true,
    }
  }

  // Filters replace the history entry, so the back button leaves the showroom.
  return (
    <PageShell>
      <div className="flex items-start gap-4">
        <BackButton fallback={PATHS.showroom} />
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-5">
          <img
            src={showroom.image}
            alt=""
            className="aspect-[640/436] w-36 shrink-0 rounded-lg object-cover"
          />
          <div className="space-y-1.5 text-sm text-white/60">
            <h1 className="text-xl font-medium text-white lg:text-2xl">{showroom.name}</h1>
            <ShowroomLocation location={showroom.location} />
            <p>
              By{' '}
              <TextLink to={generatePath(PATHS.vendor, { slug: vendor.slug })}>
                {vendor.owner}
              </TextLink>
            </p>
            <button
              type="button"
              onClick={openSupport}
              className="cursor-pointer rounded-sm text-accent-light underline transition-colors duration-200 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              Contact Store
            </button>
          </div>
        </div>
      </div>

      <div className="mt-10">
        <SearchBar
          key={query}
          label="Search this showroom"
          placeholder="Search this showroom."
          defaultValue={query}
          onSearch={(nextQuery) =>
            setSearchParams(nextQuery ? { q: nextQuery } : {}, {
              replace: true,
              preventScrollReset: true,
            })
          }
        />
      </div>
      <div className="mt-6 mb-10 lg:mt-8">
        <CategoryTabs
          active={query ? null : (category?.slug ?? '')}
          categories={categories}
          replace
        />
      </div>
      <ProductSection {...section} replace />
    </PageShell>
  )
}
