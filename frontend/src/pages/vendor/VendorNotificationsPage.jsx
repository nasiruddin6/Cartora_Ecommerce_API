import { MessageSquareText, Package, PackageX, RotateCcw, Shirt } from 'lucide-react'
import NotificationList from '../../components/notifications/NotificationList'
import useVendorNotifications from '../../hooks/useVendorNotifications'

const ICONS = { order: Package, return: RotateCcw, design: Shirt, message: MessageSquareText, stock: PackageX }

export default function VendorNotificationsPage() {
  const { notifications, ...rest } = useVendorNotifications()

  return (
    <div className="mx-auto max-w-195">
      <div className="mb-8 text-center">
        <h1 className="font-heading text-4xl font-semibold">Notifications</h1>
        <p className="mt-2 text-white/65">New orders, returns, custom requests, messages and stock alerts for your shop.</p>
      </div>
      <NotificationList
        notifications={notifications}
        {...rest}
        icons={ICONS}
        emptyText="Nothing new. Orders, requests and messages from customers will show up here."
      />
      <p className="mt-6 text-center text-xs text-white/50">
        Built from the sample shop. Payment and account notices from Cartora will show here once payments and sign in are connected.
      </p>
    </div>
  )
}
