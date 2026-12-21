import { ChevronLeft } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router'

/** Goes to the previous page, or to `fallback` when this page was opened directly. */
export default function BackButton({ fallback }) {
  const navigate = useNavigate()
  const { key } = useLocation()

  return (
    <button
      type="button"
      onClick={() => (key === 'default' ? navigate(fallback) : navigate(-1))}
      aria-label="Go back"
      className="inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/10 transition-colors duration-200 hover:bg-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
    >
      <ChevronLeft aria-hidden="true" className="size-5" />
    </button>
  )
}
