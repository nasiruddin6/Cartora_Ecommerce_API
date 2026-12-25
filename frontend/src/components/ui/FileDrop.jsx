import { useId, useState } from 'react'
import { ImagePlus, X } from 'lucide-react'

const TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX_MB = 5

/**
 * Image picker with drag and drop and a preview.
 * `value` is `{ name, url }` or null. The url is a local object URL.
 */
export default function FileDrop({ label, value, onChange, error, name, previewAlt = 'Chosen design' }) {
  const id = useId()
  const [typeError, setTypeError] = useState('')
  const [dragging, setDragging] = useState(false)
  const message = typeError || error

  const choose = (file) => {
    if (!file) return
    if (!TYPES.includes(file.type)) return setTypeError('Choose a JPG, PNG or WebP image.')
    if (file.size > MAX_MB * 1024 * 1024) return setTypeError(`Choose an image up to ${MAX_MB} MB.`)
    setTypeError('')
    if (value) URL.revokeObjectURL(value.url)
    onChange({ name: file.name, url: URL.createObjectURL(file) })
  }

  const clear = () => {
    URL.revokeObjectURL(value.url)
    onChange(null)
  }

  return (
    <div>
      {value ? (
        <div className="relative mx-auto w-fit">
          <img src={value.url} alt={`${previewAlt}: ${value.name}`} className="max-h-60 rounded-lg object-contain" />
          <button
            type="button"
            onClick={clear}
            aria-label="Remove image"
            className="absolute -top-3 -right-3 inline-flex size-9 cursor-pointer items-center justify-center rounded-full bg-black/80 transition-colors duration-200 hover:bg-danger focus-visible:outline-2 focus-visible:outline-brand"
          >
            <X aria-hidden="true" className="size-4" />
          </button>
        </div>
      ) : (
        <label
          htmlFor={id}
          onDragOver={(event) => {
            event.preventDefault()
            setDragging(true)
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => {
            event.preventDefault()
            setDragging(false)
            choose(event.dataTransfer.files[0])
          }}
          className={`flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed px-6 py-8 text-center transition-colors duration-200 has-focus-visible:border-brand-light ${
            dragging ? 'border-brand-light bg-brand/15' : message ? 'border-danger bg-black/30' : 'border-white/25 bg-black/30 hover:border-brand-light'
          }`}
        >
          <ImagePlus aria-hidden="true" className="size-9 text-brand-light" strokeWidth={1.5} />
          <span className="font-medium">{label}</span>
          <span className="text-sm text-white/55">Drop an image here or browse. JPG, PNG or WebP, up to {MAX_MB} MB.</span>
          <input
            id={id}
            name={name}
            type="file"
            accept={TYPES.join(',')}
            aria-invalid={Boolean(message)}
            aria-describedby={message ? `${id}-error` : undefined}
            onChange={(event) => {
              choose(event.target.files[0])
              event.target.value = ''
            }}
            className="sr-only"
          />
        </label>
      )}
      {message && (
        <p id={`${id}-error`} className="mt-2 text-center text-sm text-danger">
          {message}
        </p>
      )}
    </div>
  )
}
