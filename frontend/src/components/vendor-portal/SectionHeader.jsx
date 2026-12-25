import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'

export default function SectionHeader({ id, title, viewAllTo }) {
  return (
    <div className="flex items-center justify-between gap-4 px-5 pt-5 pb-4">
      <h2 id={id} className="font-heading text-2xl font-semibold lg:text-[28px]">{title}</h2>
      {viewAllTo && (
        <Link
          to={viewAllTo}
          aria-label={`View all: ${title}`}
          className="group inline-flex items-center gap-1.5 rounded-md font-medium text-brand-light transition-colors duration-200 hover:text-white focus-visible:outline-2 focus-visible:outline-brand"
        >
          View All
          <ArrowRight aria-hidden="true" className="size-4 transition-transform duration-200 group-hover:translate-x-1" />
        </Link>
      )}
    </div>
  )
}
