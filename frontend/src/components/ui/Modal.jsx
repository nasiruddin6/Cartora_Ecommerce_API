import { useEffect, useId, useRef } from 'react'
import { X } from 'lucide-react'

/** Accessible dialog: closes with the X button, Escape or a click outside. */
const WIDTHS = {
  md: 'w-[min(100%-2rem,32rem)]',
  lg: 'w-[min(100%-2rem,56rem)]',
}

export default function Modal({ open, onClose, title, size = 'md', className = 'm-auto', children }) {
  const dialogRef = useRef(null)
  const titleId = useId()

  useEffect(() => {
    if (open) dialogRef.current.showModal()
    else dialogRef.current.close()
  }, [open])

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(event) => event.target === event.currentTarget && onClose()}
      aria-labelledby={titleId}
      className={`${WIDTHS[size]} rounded-xl border-2 border-brand bg-auth text-white backdrop:bg-black/60 ${className}`}
    >
      <div className="flex max-h-[inherit] flex-col p-5 sm:p-7">
        <div className="relative text-center">
          <h2 id={titleId} className="px-12 font-heading text-[28px] leading-tight font-medium sm:text-[32px]">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute -top-1 -right-1 inline-flex size-11 cursor-pointer items-center justify-center rounded-full transition-colors duration-200 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-brand"
          >
            <X aria-hidden="true" className="size-6" />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
