import { useState } from 'react'
import { Info } from 'lucide-react'
import { Outlet, ScrollRestoration } from 'react-router'
import SupportChat from '../components/support/SupportChat'
import VendorNavbar from '../components/vendor-portal/VendorNavbar'
import VendorSidebar from '../components/vendor-portal/VendorSidebar'
import VendorProvider from '../context/VendorProvider'
import { useVendor } from '../context/vendorContext'

function PreviewNote() {
  const { vendor } = useVendor()
  return (
    <p className="mb-6 flex items-start gap-2 rounded-lg border border-amber-300/40 bg-amber-300/10 px-4 py-2.5 text-sm text-amber-100">
      <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <span>
        Vendor preview: sign in is not connected yet, so this shows the sample shop <strong>{vendor.name}</strong>.
      </span>
    </p>
  )
}

/** Navbar, shop navigation and page area for everything under /vendor. */
export default function VendorLayout() {
  const [supportOpen, setSupportOpen] = useState(false)

  return (
    <VendorProvider>
      <VendorNavbar />
      <div className="page-glow min-h-[80dvh] bg-auth px-4 pt-6 pb-16 sm:px-6 lg:px-8 lg:pt-8 lg:pb-20">
        <div className="mx-auto max-w-330">
          <PreviewNote />
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-8">
            <aside className="lg:sticky lg:top-6 lg:self-start">
              <VendorSidebar />
            </aside>
            <main className="min-w-0">
              <Outlet context={{ openSupport: () => setSupportOpen(true) }} />
            </main>
          </div>
        </div>
      </div>
      <SupportChat open={supportOpen} onClose={() => setSupportOpen(false)} />
      <ScrollRestoration />
    </VendorProvider>
  )
}
