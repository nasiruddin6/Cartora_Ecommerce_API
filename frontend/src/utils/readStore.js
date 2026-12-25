import { readList, writeList } from './storage'

/**
 * Ids the visitor has marked as read, kept in browser storage and shared by every
 * component that subscribes (a navbar badge and a page, for example).
 */
export function createReadStore(key) {
  const listeners = new Set()
  let ids = readList(key)

  return {
    subscribe: (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    getSnapshot: () => ids,
    markRead: (newIds) => {
      const next = [...new Set([...ids, ...newIds])]
      if (next.length === ids.length) return
      ids = next
      writeList(key, ids)
      listeners.forEach((listener) => listener())
    },
  }
}

/** Adds `unread` to each notification and the helpers a notifications page needs. */
export const withReadState = (list, read, store) => {
  const notifications = list.map((item) => ({ ...item, unread: !read.includes(item.id) }))
  return {
    notifications,
    unreadCount: notifications.filter(({ unread }) => unread).length,
    markRead: (id) => store.markRead([id]),
    markAllRead: () => store.markRead(notifications.map(({ id }) => id)),
  }
}
