import { useSyncExternalStore } from 'react'
import { useEvents } from '../context/eventsContext'
import { useInbox } from '../context/inboxContext'
import { useOrders } from '../context/ordersContext'
import { buildNotifications } from '../utils/notifications'
import { readList, writeList } from '../utils/storage'

const READ_KEY = 'cartora:notifications-read'
const listeners = new Set()
let readIds = readList(READ_KEY)

const subscribe = (listener) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

const markRead = (ids) => {
  const next = [...new Set([...readIds, ...ids])]
  if (next.length === readIds.length) return
  readIds = next
  writeList(READ_KEY, readIds)
  listeners.forEach((listener) => listener())
}

/** Notifications with their read state, shared by the navbar and the notifications page. */
export default function useNotifications() {
  const { orders } = useOrders()
  const { designRequests } = useInbox()
  const { events } = useEvents()
  const read = useSyncExternalStore(subscribe, () => readIds)

  const notifications = buildNotifications({ orders, designRequests, events }).map((item) => ({
    ...item,
    unread: !read.includes(item.id),
  }))

  return {
    notifications,
    unreadCount: notifications.filter(({ unread }) => unread).length,
    markRead: (id) => markRead([id]),
    markAllRead: () => markRead(notifications.map(({ id }) => id)),
  }
}
