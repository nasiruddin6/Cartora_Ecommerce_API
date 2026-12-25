import { createContext, useContext } from 'react'

export const OrdersContext = createContext(null)

/** Placed orders, their returns and delivery requests. */
export const useOrders = () => useContext(OrdersContext)
