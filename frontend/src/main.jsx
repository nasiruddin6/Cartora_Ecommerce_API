import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import AccountProvider from './context/AccountProvider'
import EventsProvider from './context/EventsProvider'
import InboxProvider from './context/InboxProvider'
import OrdersProvider from './context/OrdersProvider'
import ShopProvider from './context/ShopProvider.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ShopProvider>
      <InboxProvider>
        <AccountProvider>
          <OrdersProvider>
            <EventsProvider>
              <App />
            </EventsProvider>
          </OrdersProvider>
        </AccountProvider>
      </InboxProvider>
    </ShopProvider>
  </StrictMode>,
)
