import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import { AUTH_LINKS } from './navConfig'

const focusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand'

export function SignUpLink({ className = '', onNavigate }) {
  return (
    <Link
      to={AUTH_LINKS.signUp}
      onClick={onNavigate}
      className={`group inline-flex items-center gap-2 rounded-md font-medium text-brand-light transition-colors duration-200 hover:text-white ${focusRing} ${className}`}
    >
      Sign Up
      <ArrowRight
        aria-hidden="true"
        className="size-5 transition-transform duration-200 group-hover:translate-x-1"
        strokeWidth={2.25}
      />
    </Link>
  )
}

export function SignInButton({ className = '', onNavigate }) {
  return (
    <Link
      to={AUTH_LINKS.signIn}
      onClick={onNavigate}
      className={`inline-flex items-center justify-center rounded-full bg-brand font-medium text-white transition-colors duration-200 hover:bg-brand-hover active:bg-brand-hover ${focusRing} ${className}`}
    >
      Sign In
    </Link>
  )
}
