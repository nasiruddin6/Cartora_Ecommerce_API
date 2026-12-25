import { CalendarHeart, Package, RotateCcw, Shirt } from 'lucide-react'
import NotificationList from '../components/notifications/NotificationList'
import PageIntro from '../components/layout/PageIntro'
import PageShell from '../components/layout/PageShell'
import useNotifications from '../hooks/useNotifications'

const ICONS = { order: Package, return: RotateCcw, design: Shirt, event: CalendarHeart }

export default function NotificationsPage() {
  const { notifications, ...rest } = useNotifications()

  return (
    <PageShell>
      <PageIntro title="Notifications" text="Orders, returns, design requests and invitations, all in one place." />
      <div className="mx-auto max-w-195">
        <NotificationList
          notifications={notifications}
          {...rest}
          icons={ICONS}
          emptyText="No notifications yet. Updates on your orders will show up here."
        />
        {notifications.length > 0 && (
          <p className="mt-6 text-center text-xs text-white/50">Updates on sample orders, designs and invitations are samples too.</p>
        )}
      </div>
    </PageShell>
  )
}
