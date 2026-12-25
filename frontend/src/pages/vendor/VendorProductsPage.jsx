import { PackagePlus, Plus } from 'lucide-react'
import { Link } from 'react-router'
import Pagination from '../../components/ui/Pagination'
import ListTools from '../../components/vendor-portal/ListTools'
import { actionButton, vendorCard } from '../../components/vendor-portal/styles'
import VendorProductCard from '../../components/vendor-portal/VendorProductCard'
import { useVendor } from '../../context/vendorContext'
import { categoryLabel, matchesProductFilter, PRODUCT_FILTERS, PRODUCT_PAGE_SIZE } from '../../data/vendorProducts'
import useListParams from '../../hooks/useListParams'
import { PATHS } from '../../routes/paths'
import { matchesSearch } from '../../utils/search'

const addButton = `${actionButton} gap-2 bg-brand px-4 hover:bg-brand-hover`

/** The vendor's own products with filter, search and pages. */
export default function VendorProductsPage() {
  const { products } = useVendor()
  const params = useListParams()
  const filter = PRODUCT_FILTERS.some(([value]) => value === params.get('filter')) ? params.get('filter') : ''
  const query = params.get('q').trim()

  const matches = products.filter(
    (product) => matchesProductFilter(product, filter) && (!query || matchesSearch(query, [product.name, categoryLabel(product.category)])),
  )
  const pageCount = Math.max(1, Math.ceil(matches.length / PRODUCT_PAGE_SIZE))
  const page = Math.min(pageCount, Math.max(1, Number.parseInt(params.get('page'), 10) || 1))
  const shown = matches.slice((page - 1) * PRODUCT_PAGE_SIZE, page * PRODUCT_PAGE_SIZE)

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-heading text-3xl font-semibold">Products</h1>
        <Link to={PATHS.vendorAddProduct} className={addButton}>
          <Plus aria-hidden="true" className="size-4" />
          Add Product
        </Link>
      </div>
      <section className={vendorCard}>
        <ListTools
          filters={PRODUCT_FILTERS}
          filter={filter}
          onFilter={(value) => params.set({ filter: value })}
          allLabel="All products"
          query={query}
          onSearch={(value) => params.set({ q: value })}
          searchLabel="Search products"
          placeholder="Search name or category"
        />
        {shown.length > 0 ? (
          <ul className="grid grid-cols-1 gap-4 px-5 pb-5 min-[480px]:grid-cols-2 xl:grid-cols-3">
            {shown.map((product) => <li key={product.id}><VendorProductCard product={product} /></li>)}
          </ul>
        ) : (
          <div className="px-5 py-14 text-center">
            {query || filter ? (
              <p className="text-white/60">Nothing matches this search or filter.</p>
            ) : (
              <>
                <PackagePlus aria-hidden="true" className="mx-auto mb-3 size-10 text-brand-light" />
                <p className="mb-4 text-white/70">Your shop has no products yet.</p>
                <Link to={PATHS.vendorAddProduct} className={addButton}>Add your first product</Link>
              </>
            )}
          </div>
        )}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 px-5 py-4">
          <Pagination page={page} pageCount={pageCount} onChange={(next) => params.set({ page: next })} label="Product pages" />
          <p className="ml-auto text-sm text-white/55">{matches.length} {matches.length === 1 ? 'result' : 'results'}</p>
        </div>
      </section>
      <p className="mt-4 text-center text-xs text-white/50">
        Products start from the sample shop. Changes are saved in this browser and do not reach the storefront yet.
      </p>
    </div>
  )
}
