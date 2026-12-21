import { useEffect, useRef, useState } from 'react'
import { Check, ChevronDown, Ruler } from 'lucide-react'
import { MEASUREMENTS } from '../../data/measurements'
import { gradientButton } from '../shop/styles'

const MENU_ID = 'measurement-types'

/** "Send Measurements" button with a menu of garment types. Saved types show a check. */
export default function MeasurementsMenu({ saved, onChoose }) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef(null)

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event) => {
      if (!rootRef.current.contains(event.target)) setOpen(false)
    }
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  return (
    <div ref={rootRef} className="relative inline-block">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-expanded={open}
        aria-controls={MENU_ID}
        className={`${gradientButton} h-11 rounded-lg px-4 text-sm`}
      >
        <Ruler aria-hidden="true" className="size-4" />
        Send Measurements
        <ChevronDown aria-hidden="true" className={`size-4 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>
      <ul
        id={MENU_ID}
        hidden={!open}
        className="absolute top-full left-0 z-20 mt-2 w-48 overflow-hidden rounded-lg border border-white/15 bg-field shadow-xl shadow-black/40"
      >
        {Object.entries(MEASUREMENTS).map(([type, { label }]) => (
          <li key={type}>
            <button
              type="button"
              onClick={() => {
                setOpen(false)
                onChoose(type)
              }}
              className="flex w-full cursor-pointer items-center justify-between px-4 py-3 text-left text-sm transition-colors duration-200 hover:bg-linear-to-r hover:from-brand-blue hover:to-brand focus-visible:bg-brand focus-visible:outline-none"
            >
              {label}
              {saved[type] && <Check aria-label="saved" className="size-4" />}
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
