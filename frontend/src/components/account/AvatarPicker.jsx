import { useId, useState } from 'react'
import { Camera } from 'lucide-react'
import Avatar from './Avatar'

const SIZE = 256
const TYPES = ['image/jpeg', 'image/png', 'image/webp']

/** Crops the photo to a small square, so it fits in browser storage. */
const toSquareDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const image = new Image()
    const url = URL.createObjectURL(file)
    image.onload = () => {
      const side = Math.min(image.width, image.height)
      const canvas = document.createElement('canvas')
      canvas.width = SIZE
      canvas.height = SIZE
      canvas
        .getContext('2d')
        .drawImage(image, (image.width - side) / 2, (image.height - side) / 2, side, side, 0, 0, SIZE, SIZE)
      URL.revokeObjectURL(url)
      resolve(canvas.toDataURL('image/jpeg', 0.85))
    }
    image.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('unreadable'))
    }
    image.src = url
  })

export default function AvatarPicker({ value, onChange }) {
  const id = useId()
  const [error, setError] = useState('')

  const choose = async (file) => {
    if (!file) return
    if (!TYPES.includes(file.type)) return setError('Choose a JPG, PNG or WebP image.')
    try {
      onChange(await toSquareDataUrl(file))
      setError('')
    } catch {
      setError('This image could not be read. Try another one.')
    }
  }

  return (
    <div className="flex flex-col items-center">
      <label htmlFor={id} className="group relative cursor-pointer rounded-full has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-brand">
        <Avatar src={value} className="size-28" />
        <span className="absolute inset-0 flex items-center justify-center rounded-full bg-black/45 transition-colors duration-200 group-hover:bg-black/60">
          <Camera aria-hidden="true" className="size-7" />
        </span>
        <span className="sr-only">Change profile photo</span>
        <input
          id={id}
          type="file"
          accept={TYPES.join(',')}
          onChange={(event) => {
            choose(event.target.files[0])
            event.target.value = ''
          }}
          className="sr-only"
        />
      </label>
      {value && (
        <button
          type="button"
          onClick={() => onChange(null)}
          className="mt-3 cursor-pointer rounded-sm text-xs text-white/60 transition-colors duration-200 hover:text-danger focus-visible:outline-2 focus-visible:outline-brand"
        >
          Remove photo
        </button>
      )}
      {error && <p role="alert" className="mt-2 text-sm text-danger">{error}</p>}
    </div>
  )
}
