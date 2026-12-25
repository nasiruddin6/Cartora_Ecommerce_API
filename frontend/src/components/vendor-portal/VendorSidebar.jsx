import { ChartNoAxesCombined, History, LayoutDashboard, Package } from 'lucide-react'
import { NavLink } from 'react-router'
import { PATHS } from '../../routes/paths'

const LINKS = [
  { to: PATHS.vendorDashboard, label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: PATHS.vendorOrders, label: 'Order History', icon: History },
  { to: PATHS.vendorProducts, label: 'My Products', icon: Package },
  { to: PATHS.vendorAnalytics, label: 'Analytics', icon: ChartNoAxesCombined },
]

/** Side navigation on large screens, a scrolling tab row on small ones. */
export default function VendorSidebar() {
  return (
    <nav aria-label="Shop" className="overflow-hidden lg:rounded-xl lg:bg-[#2a2a2e]">
      <h2 className="px-4 pt-5 pb-3 text-lg font-medium max-lg:sr-only">Navigation</h2>
      <ul className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:-mx-6 sm:px-6 lg:mx-0 lg:block lg:px-0 lg:pb-3">
        {LINKS.map(({ to, label, icon: Icon, end }) => (
          <li key={to} className="shrink-0">
            <NavLink
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-2.5 text-sm transition-colors duration-200 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand max-lg:rounded-full max-lg:border lg:py-3 ${
                  isActive
                    ? 'border-transparent bg-linear-to-r from-brand-blue via-brand to-brand text-white'
                    : 'border-white/15 text-white/60 hover:bg-white/5 hover:text-white'
                }`
              }
            >
              <Icon aria-hidden="true" className="size-4.5" />
              {label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
