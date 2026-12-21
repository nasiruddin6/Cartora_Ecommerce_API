import { Link } from 'react-router'
import { PATHS } from '../../routes/paths'

export default function EmptyState({ icon: Icon, title, text }) {
  return (
    <div className="flex flex-col items-center rounded-lg border border-white/15 bg-card px-6 py-16 text-center">
      <Icon aria-hidden="true" className="size-12 text-brand-light" strokeWidth={1.5} />
      <h2 className="mt-5 text-xl font-medium">{title}</h2>
      <p className="mt-2 text-white/60">{text}</p>
      <Link
        to={PATHS.home}
        className="mt-7 rounded-full bg-brand px-8 py-3 font-medium transition-colors duration-200 hover:bg-brand-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
      >
        Continue Shopping
      </Link>
    </div>
  )
}
