import { createContext, useContext } from 'react'

export const VendorContext = createContext(null)

/** The signed-in vendor's shop: products, orders and customer messages. */
export const useVendor = () => useContext(VendorContext)
