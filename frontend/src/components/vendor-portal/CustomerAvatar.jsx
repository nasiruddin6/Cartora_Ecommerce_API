/** Initials in a gradient circle, until customers can add a profile photo. */
export default function CustomerAvatar({ name, className = 'size-11' }) {
  const initials = name.split(/\s+/).map((part) => part[0]).slice(0, 2).join('').toUpperCase()
  return (
    <span aria-hidden="true" className={`${className} inline-flex shrink-0 items-center justify-center rounded-full bg-linear-to-br from-brand-blue to-accent-light text-sm font-semibold`}>
      {initials}
    </span>
  )
}
