import { createContext, useContext } from 'react'

export const AccountContext = createContext(null)

/** The shopper's profile and saved cards. */
export const useAccount = () => useContext(AccountContext)
