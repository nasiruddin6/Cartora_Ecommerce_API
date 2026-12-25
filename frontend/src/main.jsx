import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import AccountProvider from './context/AccountProvider'
import InboxProvider from './context/InboxProvider'
import ShopProvider from './context/ShopProvider.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ShopProvider>
      <InboxProvider>
        <AccountProvider>
          <App />
        </AccountProvider>
      </InboxProvider>
    </ShopProvider>
  </StrictMode>,
)
