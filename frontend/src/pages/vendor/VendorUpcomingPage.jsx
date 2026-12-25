import { Hammer } from 'lucide-react'
import { Link } from 'react-router'
import { PATHS } from '../../routes/paths'

/** Vendor pages whose designs are next in line. */
export default function VendorUpcomingPage({ title }) {
  return (
    <div className="flex min-h-80 flex-col items-center justify-center rounded-xl border border-white/10 bg-card/60 p-8 text-center">
      <Hammer aria-hidden="true" className="size-12 text-brand-light" strokeWidth={1.5} />
      <h1 className="mt-4 font-heading text-3xl font-semibold">{title}</h1>
      <p className="mt-2 text-white/60">This part of the vendor area is coming soon.</p>
      <Link to={PATHS.vendorDashboard} className="mt-6 rounded-full bg-brand px-7 py-2.5 font-medium transition-colors duration-200 hover:bg-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">
        Back to Dashboard
      </Link>
    </div>
  )
}
