import { Gift, Headset } from 'lucide-react'
import { Link } from 'react-router'
import { PATHS } from '../../routes/paths'

const actionStyle =
  'inline-flex size-13 cursor-pointer items-center justify-center rounded-full border border-brand bg-[#250a3d] shadow-lg shadow-black/40 transition-colors duration-200 hover:bg-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white'

/** Floating shortcuts to the discounts page and the support chat. */
export default function QuickActions({ onOpenSupport }) {
  return (
    <div className="fixed right-4 bottom-4 z-20 flex flex-col gap-3 sm:right-6 sm:bottom-6">
      <Link to={PATHS.discounts} aria-label="Discounts" className={`${actionStyle} max-sm:hidden`}>
        <Gift aria-hidden="true" className="size-6 text-amber-400" />
      </Link>
      <button type="button" onClick={onOpenSupport} aria-label="Open support chat" className={actionStyle}>
        <Headset aria-hidden="true" className="size-6 text-[#ff6b9d]" />
      </button>
    </div>
  )
}
