import { Upload } from 'lucide-react'
import { useId, useState } from 'react'
import { IMAGE_TYPES, toSquareDataUrl } from '../../utils/images'

/**
 * A round photo with an Upload button under it. `onChange` gets a small data URL and
 * returns false when it could not be saved.
 */
export default function PhotoUpload({ label, src, fallback, onChange }) {
  const id = useId()
  const [error, setError] = useState('')

  const choose = async (file) => {
    if (!file) return
    if (!IMAGE_TYPES.includes(file.type)) return setError('Choose a JPG, PNG or WebP image.')
    try {
      const saved = onChange(await toSquareDataUrl(file))
      setError(saved === false ? 'This browser has no room left to save the photo.' : '')
    } catch {
      setError('This image could not be read. Try another one.')
    }
  }

  return (
    <div className="flex flex-col items-center">
      <p className="mb-3 text-sm font-semibold">{label}</p>
      {src ? (
        <img src={src} alt="" className="size-28 rounded-full border-2 border-brand-light bg-white object-cover" />
      ) : (
        <span aria-hidden="true" className="flex size-28 items-center justify-center rounded-full border-2 border-brand-light bg-linear-to-br from-brand-blue to-brand text-3xl font-semibold">
          {fallback}
        </span>
      )}
      <label className="mt-4 inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg bg-brand px-4 text-sm font-medium transition-colors duration-200 hover:bg-brand-hover has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand">
        <Upload aria-hidden="true" className="size-4" />
        Upload
        <span className="sr-only"> {label.toLowerCase()}</span>
        <input
          id={id}
          type="file"
          accept={IMAGE_TYPES.join(',')}
          className="sr-only"
          onChange={(event) => {
            choose(event.target.files[0])
            event.target.value = ''
          }}
        />
      </label>
      {error && <p role="alert" className="mt-2 text-sm text-danger">{error}</p>}
    </div>
  )
}
