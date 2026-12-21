import { useState } from 'react'
import { Outlet, ScrollRestoration } from 'react-router'
import Footer from '../components/layout/Footer'
import Navbar from '../components/navbar/Navbar'
import SupportChat from '../components/support/SupportChat'

export default function RootLayout() {
  const [supportOpen, setSupportOpen] = useState(false)
  const openSupport = () => setSupportOpen(true)

  return (
    <>
      <Navbar />
      <main>
        <Outlet context={{ openSupport }} />
      </main>
      <Footer onOpenSupport={openSupport} />
      <SupportChat open={supportOpen} onClose={() => setSupportOpen(false)} />
      <ScrollRestoration />
    </>
  )
}
