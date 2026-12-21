import { Store } from 'lucide-react'
import { Link } from 'react-router'

/** Photo card with a title, details and one action button. */
export default function MediaCard({ title, image, to, actionLabel, children }) {
  return (
    <article className="flex flex-col rounded-lg border border-white/15 bg-card p-1 transition-colors duration-200 hover:border-brand-light">
      <img
        src={image}
        alt=""
        width="640"
        height="436"
        loading="lazy"
        className="aspect-[640/436] w-full rounded-sm object-cover"
      />
      <div className="flex flex-1 flex-col px-3 pt-5 pb-4">
        <h3 className="text-lg leading-snug font-medium lg:text-xl">{title}</h3>
        <div className="mt-1.5 mb-4 text-sm text-white/60">{children}</div>
        <Link
          to={to}
          aria-label={`${actionLabel}: ${title}`}
          className="mt-auto flex h-11 items-center justify-center gap-2.5 rounded-lg bg-brand transition-colors duration-200 hover:bg-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          <Store aria-hidden="true" className="size-4.5" />
          {actionLabel}
        </Link>
      </div>
    </article>
  )
}
