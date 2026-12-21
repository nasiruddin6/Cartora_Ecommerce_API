import { Link } from 'react-router'
import { PATHS } from '../../routes/paths'

export default function Logo({ className = '' }) {
  return (
    <Link
      to={PATHS.home}
      aria-label="Cartora home"
      className={`inline-flex items-center rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand ${className}`}
    >
      <span className="bg-linear-to-r from-brand-blue via-brand-light to-brand bg-clip-text pr-1 font-brand text-[28px] font-semibold italic leading-none tracking-tight text-transparent lg:text-[34px]">
        Cartora
      </span>
    </Link>
  )
}
