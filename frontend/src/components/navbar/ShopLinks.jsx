import { Bell, Heart, LayoutDashboard, MessageSquareText, Shirt, ShoppingBag, UserRound } from 'lucide-react'
import { NavLink } from 'react-router'
import { useShop } from '../../context/shopContext'
import useNotifications from '../../hooks/useNotifications'
import { PATHS } from '../../routes/paths'

function ShopLink({ to, label, icon: Icon, iconClass = '', count, unit = 'item', onNavigate, className = '' }) {
  return (
    <NavLink
      to={to}
      onClick={onNavigate}
      aria-label={count === undefined ? label : `${label}, ${count} ${unit}${count === 1 ? '' : 's'}`}
      className={({ isActive }) =>
        `group relative inline-flex size-10.5 items-center justify-center rounded-full border transition-colors duration-200 hover:border-brand-light hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${className} ${
          isActive ? 'border-brand-light text-brand-light' : 'border-white/25 text-white/70'
        }`
      }
    >
      <Icon aria-hidden="true" className={`size-5 ${iconClass}`} strokeWidth={1.5} />
      {count > 0 && (
        <span className="absolute -top-1.5 -right-1.5 flex h-5 min-w-5 items-center justify-center rounded-full border border-white bg-brand px-1 text-[10px] text-white">
          {count}
        </span>
      )}
    </NavLink>
  )
}

export default function ShopLinks({ onNavigate }) {
  const { cartLines, wishlistProducts } = useShop()
  const { unreadCount } = useNotifications()

  return (
    <div className="flex items-center gap-2.5">
      <ShopLink to={PATHS.wishlist} label="Wishlist" icon={Heart} iconClass="group-aria-[current=page]:fill-current" count={wishlistProducts.length} onNavigate={onNavigate} />
      <ShopLink to={PATHS.cart} label="Cart" icon={ShoppingBag} count={cartLines.length} onNavigate={onNavigate} />
      <ShopLink to={PATHS.messages} label="Messages" icon={MessageSquareText} onNavigate={onNavigate} className="max-sm:hidden" />
      <ShopLink to={PATHS.notifications} label="Notifications" icon={Bell} count={unreadCount} unit="unread notification" onNavigate={onNavigate} className="max-sm:hidden" />
      <ShopLink to={PATHS.customDesigns} label="My custom designs" icon={Shirt} onNavigate={onNavigate} className="max-sm:hidden" />
      <ShopLink to={PATHS.dashboard} label="My dashboard" icon={LayoutDashboard} onNavigate={onNavigate} className="max-sm:hidden" />
      <ShopLink to={PATHS.profile} label="My profile" icon={UserRound} onNavigate={onNavigate} className="max-sm:hidden" />
    </div>
  )
}
