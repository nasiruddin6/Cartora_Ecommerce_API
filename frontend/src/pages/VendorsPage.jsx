import { useSearchParams } from 'react-router'
import PageIntro from '../components/layout/PageIntro'
import PageShell from '../components/layout/PageShell'
import CardGrid from '../components/ui/CardGrid'
import SearchBar from '../components/ui/SearchBar'
import VendorCard from '../components/vendor/VendorCard'
import { VENDORS } from '../data/vendors'
import { matchesSearch } from '../utils/search'

export default function VendorsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const query = searchParams.get('q')?.trim() ?? ''

  const vendors = query
    ? VENDORS.filter(({ owner, name, bio }) => matchesSearch(query, [owner, name, bio]))
    : VENDORS

  return (
    <PageShell>
      <PageIntro
        title="Meet our Vendors"
        text="Discover talented designers creating authentic fashion."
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
        {query ? `Results for “${query}”` : 'All Vendors'}
      </h2>
      <CardGrid
        items={vendors}
        renderItem={(vendor) => <VendorCard vendor={vendor} />}
        emptyText="No vendors found. Try another search."
      />
    </PageShell>
  )
}
