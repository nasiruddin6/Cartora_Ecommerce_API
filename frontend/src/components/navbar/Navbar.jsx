import { useEffect, useState } from 'react'
import { Menu, X } from 'lucide-react'
import Logo from './Logo'
import NavLinks from './NavLinks'
import MobileMenu from './MobileMenu'
import ShopLinks from './ShopLinks'
import { SignInButton, SignUpLink } from './AuthActions'

const MOBILE_MENU_ID = 'mobile-menu'
const DESKTOP_QUERY = '(min-width: 1024px)'

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const closeMenu = () => setMenuOpen(false)

  useEffect(() => {
    if (!menuOpen) return

    const onKeyDown = (event) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    const desktop = window.matchMedia(DESKTOP_QUERY)
    const onBreakpoint = (event) => {
      if (event.matches) setMenuOpen(false)
    }

    document.addEventListener('keydown', onKeyDown)
    desktop.addEventListener('change', onBreakpoint)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      desktop.removeEventListener('change', onBreakpoint)
    }
  }, [menuOpen])

  return (
    <header className="relative z-10 border-b border-line px-4 pt-6 pb-4 sm:px-6 lg:px-8 lg:pt-10 lg:pb-5">
      <nav
        aria-label="Main"
        className="relative mx-auto flex h-16 max-w-330 items-center justify-between rounded-full border border-line bg-surface pr-3 pl-6 md:h-18 lg:h-20 lg:pr-4 lg:pl-8"
      >
        <Logo />

        <div className="ml-auto flex items-center gap-2 md:gap-4 xl:gap-8">
          <NavLinks
            className="flex items-center gap-5 max-lg:hidden xl:gap-8"
            linkClassName="text-[15px] lg:text-base"
          />
          <ShopLinks onNavigate={closeMenu} />
          <SignUpLink className="max-lg:hidden xl:text-xl" />
          <SignInButton className="h-11 px-6 max-lg:hidden xl:h-12.5 xl:px-11 xl:text-xl" />
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-controls={MOBILE_MENU_ID}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            className="inline-flex size-11 items-center justify-center rounded-full text-white transition-colors duration-200 hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-brand lg:hidden"
          >
            {menuOpen ? <X className="size-6" /> : <Menu className="size-6" />}
          </button>
        </div>

        <MobileMenu id={MOBILE_MENU_ID} open={menuOpen} onClose={closeMenu} />
      </nav>
    </header>
  )
}
