import { NavLink } from 'react-router'
import { NAV_LINKS } from './navConfig'

export default function NavLinks({ className = '', linkClassName = '', onNavigate }) {
  return (
    <ul className={className}>
      {NAV_LINKS.map(({ label, to }) => (
        <li key={to}>
          <NavLink
            to={to}
            onClick={onNavigate}
            className={({ isActive }) =>
              `rounded-md transition-colors duration-200 hover:text-brand-light focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand ${
                isActive ? 'text-brand-light' : 'text-white'
              } ${linkClassName}`
            }
          >
            {label}
          </NavLink>
        </li>
      ))}
    </ul>
  )
}
