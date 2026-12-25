import { useSyncExternalStore } from 'react'
import { useEvents } from '../context/eventsContext'
import { useInbox } from '../context/inboxContext'
import { useOrders } from '../context/ordersContext'
import { buildNotifications } from '../utils/notifications'
import { createReadStore, withReadState } from '../utils/readStore'

const store = createReadStore('cartora:notifications-read')

/** Notifications with their read state, shared by the navbar and the notifications page. */
export default function useNotifications() {
  const { orders } = useOrders()
  const { designRequests } = useInbox()
  const { events } = useEvents()
  const read = useSyncExternalStore(store.subscribe, store.getSnapshot)

  return withReadState(buildNotifications({ orders, designRequests, events }), read, store)
}
