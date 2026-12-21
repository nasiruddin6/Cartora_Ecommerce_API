import { Link } from 'react-router'

export default function PromoBanner({ title, to, image }) {
  return (
    <Link
      to={to}
      className="group relative flex h-24 items-center overflow-hidden rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand sm:h-25.5"
    >
      <img
        src={image}
        alt=""
        className="absolute inset-0 size-full object-cover transition-transform duration-300 group-hover:scale-105 motion-reduce:transform-none"
      />
      <span className="relative w-full bg-linear-to-r from-brand from-10% to-transparent to-75% py-3 pl-4 font-heading text-xl font-semibold sm:pl-6 sm:text-2xl">
        {title}
      </span>
    </Link>
  )
}
