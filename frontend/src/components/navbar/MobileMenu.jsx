import NavLinks from './NavLinks'
import { SignInButton, SignUpLink } from './AuthActions'

export default function MobileMenu({ id, open, onClose }) {
  return (
    <div
      id={id}
      hidden={!open}
      className="absolute inset-x-0 top-full mt-3 rounded-3xl border border-line bg-surface p-5 shadow-2xl shadow-black/40 md:hidden"
    >
      <NavLinks
        onNavigate={onClose}
        className="flex flex-col"
        linkClassName="block px-2 py-3 text-base"
      />
      <div className="mt-4 flex flex-col gap-3 border-t border-line pt-5">
        <SignUpLink onNavigate={onClose} className="justify-center py-2 text-lg" />
        <SignInButton onNavigate={onClose} className="h-12 w-full text-lg" />
      </div>
    </div>
  )
}
