import { ArrowLeft, ArrowRight } from 'lucide-react'

/** Page numbers with the first, last and nearby pages, and "…" for the gaps. */
const pageList = (page, count) => {
  const pages = new Set([1, count, page - 1, page, page + 1])
  const sorted = [...pages].filter((item) => item >= 1 && item <= count).toSorted((a, b) => a - b)
  return sorted.flatMap((item, index) => (index > 0 && item - sorted[index - 1] > 1 ? ['gap', item] : [item]))
}

const arrow =
  'inline-flex size-9 cursor-pointer items-center justify-center rounded-md bg-accent transition-colors duration-200 hover:bg-accent-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-40'

export default function Pagination({ page, pageCount, onChange, label = 'Pages' }) {
  if (pageCount <= 1) return null

  return (
    <nav aria-label={label} className="flex items-center gap-1.5">
      <button type="button" onClick={() => onChange(page - 1)} disabled={page === 1} aria-label="Previous page" className={arrow}>
        <ArrowLeft aria-hidden="true" className="size-4" />
      </button>
      <ul className="flex items-center gap-1">
        {pageList(page, pageCount).map((item, index) =>
          item === 'gap' ? (
            <li key={`gap-${index}`} aria-hidden="true" className="px-1 text-white/50">…</li>
          ) : (
            <li key={item}>
              <button
                type="button"
                onClick={() => onChange(item)}
                aria-current={item === page ? 'page' : undefined}
                aria-label={`Page ${item}`}
                className={`inline-flex size-9 cursor-pointer items-center justify-center rounded-md text-sm transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-brand ${item === page ? 'bg-accent text-white' : 'text-white/70 hover:bg-white/10'}`}
              >
                {item}
              </button>
            </li>
          ),
        )}
      </ul>
      <button type="button" onClick={() => onChange(page + 1)} disabled={page === pageCount} aria-label="Next page" className={arrow}>
        <ArrowRight aria-hidden="true" className="size-4" />
      </button>
    </nav>
  )
}
