import { useId, useState } from 'react'
import { ImagePlus, X } from 'lucide-react'
import { IMAGE_TYPES, toSquareDataUrl } from '../../utils/images'

/** Up to `max` small photos, kept as data URLs. */
export default function ImageUploads({ label, value, onChange, max = 3, error }) {
  const id = useId()
  const [readError, setReadError] = useState('')
  const message = readError || error

  const add = async (files) => {
    const chosen = [...files].slice(0, max - value.length)
    if (chosen.some((file) => !IMAGE_TYPES.includes(file.type))) {
      return setReadError('Choose JPG, PNG or WebP images.')
    }
    try {
      const urls = await Promise.all(chosen.map((file) => toSquareDataUrl(file, 320)))
      onChange([...value, ...urls])
      setReadError('')
    } catch {
      setReadError('An image could not be read. Try another one.')
    }
  }

  return (
    <div>
      <p id={`${id}-label`} className="mb-2 text-sm">{label}</p>
      <ul className="flex flex-wrap gap-3">
        {value.map((url, index) => (
          <li key={url.slice(-40) + index} className="relative">
            <img src={url} alt={`Photo ${index + 1}`} className="size-20 rounded-lg object-cover" />
            <button
              type="button"
              onClick={() => onChange(value.filter((_, item) => item !== index))}
              aria-label={`Remove photo ${index + 1}`}
              className="absolute -top-2 -right-2 inline-flex size-7 cursor-pointer items-center justify-center rounded-full bg-danger focus-visible:outline-2 focus-visible:outline-white"
            >
              <X aria-hidden="true" className="size-4" />
            </button>
          </li>
        ))}
        {value.length < max && (
          <li>
            <label
              htmlFor={id}
              className="flex size-20 cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-white/30 bg-black/30 text-xs text-white/55 transition-colors duration-200 hover:border-brand-light has-focus-visible:outline-2 has-focus-visible:outline-brand"
            >
              <ImagePlus aria-hidden="true" className="size-6 text-brand-light" />
              Upload
              <input
                id={id}
                type="file"
                multiple
                accept={IMAGE_TYPES.join(',')}
                aria-labelledby={`${id}-label`}
                aria-invalid={Boolean(message)}
                onChange={(event) => {
                  add(event.target.files)
                  event.target.value = ''
                }}
                className="sr-only"
              />
            </label>
          </li>
        )}
      </ul>
      {message && <p className="mt-2 text-sm text-danger">{message}</p>}
    </div>
  )
}
