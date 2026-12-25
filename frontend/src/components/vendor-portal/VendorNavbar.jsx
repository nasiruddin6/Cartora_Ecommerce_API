import { Bell, Inbox, MessageSquareText, UserRound } from 'lucide-react'
import { Link, NavLink } from 'react-router'
import { PATHS } from '../../routes/paths'
import useVendorNotifications from '../../hooks/useVendorNotifications'
import Logo from '../navbar/Logo'

const ICON_LINKS = [
  { to: PATHS.vendorRequests, label: 'Custom requests', icon: Inbox },
  { to: PATHS.vendorMessages, label: 'Customer messages', icon: MessageSquareText },
  { to: PATHS.vendorNotifications, label: 'Notifications', icon: Bell },
  { to: PATHS.vendorProfile, label: 'Shop profile', icon: UserRound },
]

export default function VendorNavbar() {
  const { unreadCount } = useVendorNotifications()

  return (
    <header className="border-b border-line px-4 pt-6 pb-4 sm:px-6 lg:px-8 lg:pt-10 lg:pb-5">
      <nav
        aria-label="Vendor"
        className="mx-auto flex h-16 max-w-330 items-center justify-between gap-3 rounded-full border border-line bg-surface pr-3 pl-6 md:h-18 lg:h-20 lg:pr-4 lg:pl-8"
      >
        <Logo />
        <div className="flex items-center gap-2 sm:gap-2.5">
          {ICON_LINKS.map(({ to, label, icon: Icon }, index) => {
            const count = to === PATHS.vendorNotifications ? unreadCount : 0
            return (
              <NavLink
                key={to}
                to={to}
                aria-label={count > 0 ? `${label}, ${count} unread` : label}
                className={({ isActive }) =>
                  `relative inline-flex size-10.5 items-center justify-center rounded-full border transition-colors duration-200 hover:border-brand-light hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
                    index === 0 ? 'max-[380px]:hidden' : ''
                  } ${isActive ? 'border-brand-light text-brand-light' : 'border-white/25 text-white/70'}`
                }
              >
                <Icon aria-hidden="true" className="size-5" strokeWidth={1.5} />
                {count > 0 && (
                  <span aria-hidden="true" className="absolute -top-1.5 -right-1.5 flex h-5 min-w-5 items-center justify-center rounded-full border border-white bg-brand px-1 text-[10px] text-white">
                    {count}
                  </span>
                )}
              </NavLink>
            )
          })}
          <Link
            to={PATHS.vendorDashboard}
            className="ml-1 inline-flex h-11 items-center rounded-full bg-brand px-5 text-sm font-medium transition-colors duration-200 hover:bg-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand max-sm:hidden lg:h-12 lg:px-7 lg:text-base"
          >
            Dashboard
          </Link>
        </div>
      </nav>
    </header>
  )
}
