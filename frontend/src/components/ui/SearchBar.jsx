import { Search } from 'lucide-react'

export default function SearchBar({
  label = 'Search products',
  placeholder = 'Find your perfect tailor, design, or outfit.',
  defaultValue = '',
  onSearch,
}) {
  const handleSubmit = (event) => {
    event.preventDefault()
    onSearch(new FormData(event.currentTarget).get('q').trim())
  }

  return (
    <form
      role="search"
      onSubmit={handleSubmit}
      className="mx-auto flex h-13 max-w-139 rounded-lg border border-white/12 bg-white/4 transition-colors duration-200 focus-within:border-brand"
    >
      <label className="flex min-w-0 flex-1 items-center gap-2.5 pl-4">
        <Search aria-hidden="true" className="size-5 shrink-0" />
        <span className="sr-only">{label}</span>
        <input
          name="q"
          type="search"
          defaultValue={defaultValue}
          placeholder={placeholder}
          className="h-full min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted"
        />
      </label>
      <button
        type="submit"
        className="-m-px cursor-pointer rounded-lg bg-brand px-5 transition-colors duration-200 hover:bg-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand sm:px-9"
      >
        Search
      </button>
    </form>
  )
}
