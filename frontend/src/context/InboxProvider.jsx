import { useEffect, useState } from 'react'
import { SAMPLE_CONVERSATIONS, SAMPLE_REQUESTS } from '../data/inbox'
import { getProduct } from '../data/products'
import { readList, writeList } from '../utils/storage'
import { InboxContext } from './inboxContext'

const REQUESTS_KEY = 'cartora:design-requests'

const loadRequests = () => {
  const saved = readList(REQUESTS_KEY).filter((request) => getProduct(request?.slug))
  return saved.length > 0 ? saved : SAMPLE_REQUESTS
}

/**
 * Messages to vendors and custom design requests.
 * Messages last until the page reloads. Requests are saved in the browser.
 */
// TODO: load and send both through the API once the backend is ready.
export default function InboxProvider({ children }) {
  const [conversations, setConversations] = useState(SAMPLE_CONVERSATIONS)
  const [designRequests, setDesignRequests] = useState(loadRequests)

  useEffect(() => { writeList(REQUESTS_KEY, designRequests) }, [designRequests])

  const sendMessage = (vendorSlug, content) =>
    setConversations((current) => ({
      ...current,
      [vendorSlug]: [
        ...(current[vendorSlug] ?? []),
        // `local` marks messages typed here, which no vendor receives yet.
        { ...content, id: crypto.randomUUID(), mine: true, local: true, sentAt: Date.now() },
      ],
    }))

  const addDesignRequest = (request) =>
    setDesignRequests((current) => [
      { ...request, id: crypto.randomUUID(), price: null, status: 'pending' },
      ...current,
    ])

  const markOrdered = (id) =>
    setDesignRequests((current) =>
      current.map((request) => (request.id === id ? { ...request, status: 'ordered' } : request)),
    )

  return (
    <InboxContext
      value={{ conversations, sendMessage, designRequests, addDesignRequest, markOrdered }}
    >
      {children}
    </InboxContext>
  )
}
