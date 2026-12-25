import { ImagePlus, X } from 'lucide-react'
import { useId, useState } from 'react'
import { imageSrc, PRODUCT_LIMITS } from '../../data/vendorProducts'
import { IMAGE_TYPES, toSquareDataUrl } from '../../utils/images'

const MAX_FILE_MB = 10

/** Product photos: the first one is the cover. New photos are shrunk to fit in browser storage. */
export default function ImagePicker({ images, onChange, error }) {
  const id = useId()
  const [notice, setNotice] = useState('')
  const room = PRODUCT_LIMITS.images - images.length

  const addFiles = async (fileList) => {
    const files = [...fileList]
    const usable = files.filter((file) => IMAGE_TYPES.includes(file.type) && file.size <= MAX_FILE_MB * 1024 * 1024)
    const results = await Promise.allSettled(usable.slice(0, room).map((file) => toSquareDataUrl(file, 480)))
    const added = results.filter((result) => result.status === 'fulfilled').map((result) => result.value)

    const skipped = files.length - added.length
    let message = ''
    if (files.length > room) message = `Only ${PRODUCT_LIMITS.images} photos fit, so some were left out.`
    else if (skipped > 0) message = `Some files were skipped. Use JPG, PNG or WebP photos under ${MAX_FILE_MB} MB.`
    setNotice(message)
    if (added.length > 0) onChange([...images, ...added])
  }

  const remove = (index) => {
    setNotice('')
    onChange(images.filter((_, position) => position !== index))
  }

  return (
    <fieldset aria-describedby={`${id}-hint${error ? ` ${id}-error` : ''}`}>
      <legend className="mb-2 block text-sm">Images</legend>
      <p id={`${id}-hint`} className="mb-3 text-xs text-white/55">
        Up to {PRODUCT_LIMITS.images} photos. The first one is the cover. Photos are cropped square.
      </p>
      <ul className="flex flex-wrap gap-3">
        {images.map((image, index) => (
          <li key={`${index}-${image.slice(-24)}`} className="relative size-28 sm:size-32">
            <img src={imageSrc(image)} alt={`Photo ${index + 1}${index === 0 ? ' (cover)' : ''}`} className="size-full rounded-md bg-white object-cover" />
            {index === 0 && <span className="absolute bottom-1.5 left-1.5 rounded-sm bg-black/70 px-1.5 py-0.5 text-[11px]">Cover</span>}
            <button
              type="button"
              onClick={() => remove(index)}
              aria-label={`Remove photo ${index + 1}`}
              className="absolute -top-2 -right-2 grid size-6 cursor-pointer place-items-center rounded-full bg-danger shadow transition-colors hover:bg-[#d61f52] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <X aria-hidden="true" className="size-3.5" strokeWidth={3} />
            </button>
          </li>
        ))}
        {room > 0 && (
          <li>
            <label
              className={`flex size-28 cursor-pointer flex-col items-center justify-center gap-2 rounded-md border-2 border-dashed bg-black/30 text-sm text-white/60 transition-colors duration-200 focus-within:border-brand-light hover:border-brand-light hover:text-white sm:size-32 ${error ? 'border-danger' : 'border-accent-light/60'}`}
            >
              <ImagePlus aria-hidden="true" className="size-8 text-brand-light" />
              Upload
              <input
                id={id}
                name="images"
                type="file"
                multiple
                accept={IMAGE_TYPES.join(',')}
                aria-invalid={Boolean(error)}
                className="sr-only"
                onChange={(event) => {
                  addFiles(event.target.files)
                  event.target.value = ''
                }}
              />
            </label>
          </li>
        )}
      </ul>
      {error && <p id={`${id}-error`} className="mt-2 text-sm text-danger">{error}</p>}
      {notice && <p role="status" className="mt-2 text-sm text-amber-200">{notice}</p>}
    </fieldset>
  )
}
