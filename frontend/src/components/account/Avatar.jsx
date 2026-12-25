import { User } from 'lucide-react'

/** Profile photo, or a placeholder icon when there is none. */
export default function Avatar({ src, className = 'size-24' }) {
  return src ? (
    <img src={src} alt="" className={`${className} shrink-0 rounded-full object-cover`} />
  ) : (
    <span
      aria-hidden="true"
      className={`${className} flex shrink-0 items-center justify-center rounded-full bg-linear-to-br from-brand-blue to-brand`}
    >
      <User className="size-1/2" strokeWidth={1.5} />
    </span>
  )
}
