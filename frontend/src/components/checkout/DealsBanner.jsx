import { Megaphone } from 'lucide-react'
import { Link } from 'react-router'
import { getHotDeals } from '../../data/products'
import { PATHS } from '../../routes/paths'
import { pillButton } from '../shop/styles'

const BIGGEST_DISCOUNT = Math.max(...getHotDeals().map(({ discount }) => discount))

/** `action` replaces the default link to the Hot Deals page. */
export default function DealsBanner({ action }) {
  return (
    <section
      aria-label="Hot deals"
      className="relative flex items-center justify-between overflow-hidden rounded-lg bg-linear-to-r from-[#d5743a] via-[#d2467f] to-[#c400b8] px-6 py-10 sm:px-9"
    >
      <div>
        <p className="flex items-center gap-3">
          <span className="text-xl leading-tight sm:text-2xl">
            UP
            <br />
            TO
          </span>
          <span className="text-4xl font-semibold sm:text-5xl">{BIGGEST_DISCOUNT}% OFF</span>
        </p>
        {action ?? (
          <Link to={PATHS.hotDeals} className={`${pillButton} mt-7 w-56`}>
            View deals
          </Link>
        )}
      </div>
      <Megaphone
        aria-hidden="true"
        strokeWidth={1.25}
        className="hidden size-44 -rotate-12 fill-brand/50 text-[#ffd9a0] sm:block lg:mr-10"
      />
    </section>
  )
}
