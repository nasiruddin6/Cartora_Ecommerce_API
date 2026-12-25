import { ChevronDown, Search } from 'lucide-react'

/** Status filter and search box above a vendor table. Both live in the URL. */
export default function ListTools({
  filters,
  filter,
  onFilter,
  query,
  onSearch,
  searchLabel,
  placeholder = 'Search order or customer',
  allLabel = 'All statuses',
}) {
  return (
    <div className="flex flex-wrap items-center gap-3 px-5 pt-5 pb-4">
      {filters && (
        <div className="relative">
          <select
            aria-label="Filter by status"
            value={filter}
            onChange={(event) => onFilter(event.target.value)}
            className="h-10 cursor-pointer appearance-none rounded-lg border border-brand-light/70 bg-transparent pr-9 pl-3 text-sm outline-none focus:border-brand-light *:bg-field"
          >
            <option value="">{allLabel}</option>
            {filters.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
          <ChevronDown aria-hidden="true" className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2" />
        </div>
      )}
      <form
        role="search"
        onSubmit={(event) => {
          event.preventDefault()
          onSearch(new FormData(event.currentTarget).get('q').trim())
        }}
        className="flex h-10 min-w-48 flex-1 items-center gap-2 rounded-lg border border-brand-light/70 px-3 focus-within:border-brand-light sm:max-w-80"
      >
        <Search aria-hidden="true" className="size-4 shrink-0" />
        <label className="sr-only" htmlFor="list-search">{searchLabel}</label>
        <input
          key={query}
          id="list-search"
          name="q"
          type="search"
          defaultValue={query}
          placeholder={placeholder}
          className="h-full min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-white/45"
        />
      </form>
    </div>
  )
}
