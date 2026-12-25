import { createContext, useContext } from 'react'

export const EventsContext = createContext(null)

/** Events the shopper hosts or was invited to. */
export const useEvents = () => useContext(EventsContext)
