import { createContext, useContext } from 'react'

export const InboxContext = createContext(null)

export const useInbox = () => useContext(InboxContext)
