import { useState } from 'react'
import { SlidersHorizontal } from 'lucide-react'
import { useSearchParams } from 'react-router'
import PageIntro from '../components/layout/PageIntro'
import PageShell from '../components/layout/PageShell'
import ShowroomCard from '../components/showroom/ShowroomCard'
import ShowroomFilters from '../components/showroom/ShowroomFilters'
import CardGrid from '../components/ui/CardGrid'
import SearchBar from '../components/ui/SearchBar'
import { getByCategory, getByVendor } from '../data/products'
import { SHOWROOMS } from '../data/showrooms'
import { matchesSearch } from '../utils/search'

const FILTERS_ID = 'showroom-filters'

export default function ShowroomsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const query = searchParams.get('q')?.trim() ?? ''
  const city = searchParams.get('city') ?? ''
  const category = searchParams.get('category') ?? ''

  const [filtersOpen, setFiltersOpen] = useState(Boolean(city || category))

  const setParam = (name, value) =>
    setSearchParams(
      (current) => {
        const next = new URLSearchParams(current)
        if (value) next.set(name, value)
        else next.delete(name)
        return next
      },
      { preventScrollReset: true },
    )

  const showrooms = SHOWROOMS.filter(
    ({ name, location, vendor, ...showroom }) =>
      (!query || matchesSearch(query, [name, location, vendor.owner])) &&
      (!city || showroom.city === city) &&
      (!category || getByCategory(category, getByVendor(vendor.slug)).length > 0),
  )

  return (
    <PageShell>
      <PageIntro
        title="Discover Our Showrooms"
        text="Explore showrooms across the country, view their collections, and step into a world of elegance and craftsmanship."
      />
      <SearchBar
        key={query}
        label="Search showrooms"
        placeholder="Search by showroom, vendor or area."
        defaultValue={query}
        onSearch={(nextQuery) => setParam('q', nextQuery)}
      />

      <div className="mt-12 mb-6 flex items-center justify-between gap-4">
        <h2 className="font-heading text-[28px] font-medium lg:text-[32px]">
          {query ? `Results for “${query}”` : 'All Showrooms'}
        </h2>
        <button
          type="button"
          onClick={() => setFiltersOpen((open) => !open)}
          aria-expanded={filtersOpen}
          aria-controls={FILTERS_ID}
          aria-label="Filters"
          className="inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-brand-light transition-colors duration-200 hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-brand"
        >
          <SlidersHorizontal aria-hidden="true" className="size-6" />
        </button>
      </div>
      {filtersOpen && (
        <ShowroomFilters id={FILTERS_ID} city={city} category={category} onChange={setParam} />
      )}

      <CardGrid
        items={showrooms}
        renderItem={(showroom) => <ShowroomCard showroom={showroom} />}
        emptyText="No showrooms found. Try another search or filter."
      />
    </PageShell>
  )
}
