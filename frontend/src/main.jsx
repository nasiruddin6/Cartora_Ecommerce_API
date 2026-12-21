import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import InboxProvider from './context/InboxProvider'
import ShopProvider from './context/ShopProvider.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ShopProvider>
      <InboxProvider>
        <App />
      </InboxProvider>
    </ShopProvider>
  </StrictMode>,
)
