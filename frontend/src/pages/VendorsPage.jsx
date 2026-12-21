import { useSearchParams } from 'react-router'
import PageIntro from '../components/layout/PageIntro'
import PageShell from '../components/layout/PageShell'
import CardGrid from '../components/ui/CardGrid'
import SearchBar from '../components/ui/SearchBar'
import VendorCard from '../components/vendor/VendorCard'
import { getTopVendors } from '../data/products'
import { VENDORS } from '../data/vendors'
import { matchesSearch } from '../utils/search'

/** All vendors, or the ranked list when `top` is set. */
export default function VendorsPage({ top = false }) {
  const [searchParams, setSearchParams] = useSearchParams()
  const query = searchParams.get('q')?.trim() ?? ''

  const list = top ? getTopVendors() : VENDORS
  const vendors = query
    ? list.filter(({ owner, name, bio }) => matchesSearch(query, [owner, name, bio]))
    : list

  return (
    <PageShell>
      <PageIntro
        title={top ? 'Meet Our Top Vendors' : 'Meet our Vendors'}
        text={
          top
            ? 'The vendors whose products shoppers rate highest.'
            : 'Discover talented designers creating authentic fashion.'
        }
      />
      <SearchBar
        key={query}
        label="Search vendors"
        placeholder="Search by name, shop or craft."
        defaultValue={query}
        onSearch={(nextQuery) =>
          setSearchParams(nextQuery ? { q: nextQuery } : {}, { preventScrollReset: true })
        }
      />
      <h2 className="mt-12 mb-6 font-heading text-[28px] font-medium lg:text-[32px]">
        {query ? `Results for “${query}”` : top ? 'Top Vendors' : 'All Vendors'}
      </h2>
      <CardGrid
        items={vendors}
        renderItem={(vendor) => <VendorCard vendor={vendor} />}
        emptyText="No vendors found. Try another search."
      />
    </PageShell>
  )
}
