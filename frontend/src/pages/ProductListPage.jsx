import { useSearchParams } from 'react-router'
import PageIntro from '../components/layout/PageIntro'
import PageShell from '../components/layout/PageShell'
import CategoryTabs from '../components/product/CategoryTabs'
import ProductSection from '../components/product/ProductSection'
import SearchBar from '../components/ui/SearchBar'
import { CATEGORIES } from '../data/categories'
import { getByCategory, searchProducts } from '../data/products'

/**
 * A full product list with its own search and category filter, kept in the URL.
 * `banner` shows above the search instead of the page intro.
 */
export default function ProductListPage({ title, text, sectionTitle = title, products, banner, sectionId }) {
  const [searchParams, setSearchParams] = useSearchParams()
  const categories = CATEGORIES.filter((item) => getByCategory(item.slug, products).length > 0)

  const query = searchParams.get('q')?.trim() ?? ''
  const category = categories.find(({ slug }) => slug === searchParams.get('category'))

  let section = { title: sectionTitle, products }
  if (query) {
    section = { title: `Results for “${query}”`, products: searchProducts(query, products), clearable: true }
  } else if (category) {
    section = { title: category.label, products: getByCategory(category.slug, products), clearable: true }
  }

  // Filters replace the history entry, so the back button leaves the page.
  return (
    <PageShell>
      {banner ? (
        <>
          <h1 className="sr-only">{title}</h1>
          <div className="mb-8">{banner}</div>
        </>
      ) : (
        <PageIntro title={title} text={text} />
      )}
      <SearchBar
        key={query}
        label={`Search ${title}`}
        defaultValue={query}
        onSearch={(nextQuery) =>
          setSearchParams(nextQuery ? { q: nextQuery } : {}, { replace: true, preventScrollReset: true })
        }
      />
      <div className="mt-6 mb-10 lg:mt-8">
        <CategoryTabs active={query ? null : (category?.slug ?? '')} categories={categories} replace />
      </div>
      <div id={sectionId} className="scroll-mt-6">
        <ProductSection {...section} replace />
      </div>
    </PageShell>
  )
}
