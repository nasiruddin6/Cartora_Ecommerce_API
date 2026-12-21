import { createContext, useContext } from 'react'

export const ShopContext = createContext(null)

/** Cart and wishlist state with the actions that change them. */
export const useShop = () => useContext(ShopContext)
