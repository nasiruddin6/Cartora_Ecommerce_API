import { CircleX } from 'lucide-react'

export default function RemoveButton({ label, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="absolute top-3 right-0 inline-flex size-10 cursor-pointer items-center justify-center rounded-full text-white/60 transition-colors duration-200 hover:text-danger focus-visible:outline-2 focus-visible:outline-brand lg:static"
    >
      <CircleX aria-hidden="true" className="size-6" strokeWidth={1.25} />
    </button>
  )
}
