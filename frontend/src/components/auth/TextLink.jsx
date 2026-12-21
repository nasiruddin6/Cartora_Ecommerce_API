import { Link } from 'react-router'

const TONES = {
  accent: 'text-accent-light hover:text-white',
  plain: 'text-white hover:text-brand-light',
}

export default function TextLink({ tone = 'accent', className = '', ...linkProps }) {
  return (
    <Link
      className={`rounded-sm transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${TONES[tone]} ${className}`}
      {...linkProps}
    />
  )
}
