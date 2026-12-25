import { useContext } from 'react'
import { useOutletContext } from 'react-router'
import { AccountAreaContext } from '../../context/accountArea'
import QuickActions from '../support/QuickActions'

/**
 * Background, page width and floating shortcuts shared by the storefront pages.
 * Inside the vendor area the vendor layout already provides them.
 */
export default function PageShell({ children }) {
  const { openSupport } = useOutletContext()
  if (useContext(AccountAreaContext)?.vendor) return <div>{children}</div>

  return (
    <div className="page-glow min-h-[70dvh] bg-auth px-4 pt-6 pb-16 sm:px-6 lg:px-8 lg:pt-8 lg:pb-20">
      <div className="mx-auto max-w-330">{children}</div>
      <QuickActions onOpenSupport={openSupport} />
    </div>
  )
}
