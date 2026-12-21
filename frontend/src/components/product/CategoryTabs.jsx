import { Link } from 'react-router'
import { CATEGORIES } from '../../data/categories'

const ALL_TAB = { slug: '', label: 'All' }

/**
 * Links that set `?category=` on the current page.
 * `replace` keeps filter changes out of the browser history.
 */
export default function CategoryTabs({ active, categories = CATEGORIES, replace = false }) {
  return (
    <nav aria-label="Product categories">
      <ul className="no-scrollbar -mx-4 flex gap-2.5 overflow-x-auto px-4 py-1 sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0">
        {[ALL_TAB, ...categories].map(({ slug, label }) => {
          const isActive = slug === active
          return (
            <li key={slug} className="max-w-50 shrink-0 grow">
              <Link
                to={{ search: slug ? `?category=${slug}` : '' }}
                replace={replace}
                preventScrollReset
                aria-current={isActive ? 'true' : undefined}
                className={`flex h-9 items-center justify-center rounded-md border px-4 text-xs whitespace-nowrap transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-brand ${
                  isActive
                    ? 'border-transparent bg-linear-to-r from-brand-blue to-brand text-white'
                    : 'border-white/12 bg-white/3 text-white/70 hover:border-brand-light hover:text-white'
                }`}
              >
                {label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
