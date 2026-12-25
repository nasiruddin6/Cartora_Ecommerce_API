import { useSyncExternalStore } from 'react'
import { useVendor } from '../context/vendorContext'
import { buildVendorNotifications } from '../utils/vendorNotifications'
import { createReadStore, withReadState } from '../utils/readStore'

const store = createReadStore('cartora:vendor-notifications-read')

/** The shop's notifications with their read state, shared by the vendor navbar and page. */
export default function useVendorNotifications() {
  const { orders, requests, products, chats } = useVendor()
  const read = useSyncExternalStore(store.subscribe, store.getSnapshot)

  return withReadState(buildVendorNotifications({ orders, requests, products, chats }), read, store)
}
