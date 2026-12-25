import { useId, useState } from 'react'
import { FileText, UploadCloud, X } from 'lucide-react'
import { CV_MAX_MB, CV_TYPES } from './applicationForm'

const formatSize = (bytes) => (bytes < 1024 * 1024 ? `${Math.ceil(bytes / 1024)} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`)

/** CV picker with drag and drop. `value` is `{ name, size }`; the file itself stays on the device. */
export default function CvUpload({ value, onChange, error }) {
  const id = useId()
  const [typeError, setTypeError] = useState('')
  const [dragging, setDragging] = useState(false)
  const message = typeError || error

  const choose = (file) => {
    if (!file) return
    if (!CV_TYPES[file.type]) return setTypeError('Choose a PDF, DOC or DOCX file.')
    if (file.size > CV_MAX_MB * 1024 * 1024) return setTypeError(`Choose a file up to ${CV_MAX_MB} MB.`)
    setTypeError('')
    onChange({ name: file.name, size: file.size })
  }

  return (
    <div>
      <p id={`${id}-label`} className="mb-2.5 text-sm sm:text-base">Upload Your CV / Resume</p>
      {value ? (
        <div className="flex items-center gap-3 rounded-2xl bg-field px-4 py-4 sm:px-6">
          <FileText aria-hidden="true" className="size-6 shrink-0 text-brand-light" />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm">{value.name}</span>
            <span className="text-xs text-white/50">{formatSize(value.size)}</span>
          </span>
          <button
            type="button"
            onClick={() => onChange(null)}
            aria-label="Remove CV"
            className="inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors duration-200 hover:bg-danger focus-visible:outline-2 focus-visible:outline-brand"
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
          className={`flex cursor-pointer flex-col items-center gap-1 rounded-2xl border border-dashed bg-field px-4 py-6 text-center transition-colors duration-200 has-focus-visible:outline-2 has-focus-visible:outline-brand ${dragging ? 'border-brand-light' : message ? 'border-danger' : 'border-white/20 hover:border-brand-light'}`}
        >
          <UploadCloud aria-hidden="true" className="size-7" />
          <span className="text-sm font-medium">Drop your file here or browse</span>
          <span className="text-xs text-white/50">PDF, DOC or DOCX, up to {CV_MAX_MB} MB</span>
          <span className="mt-2 rounded-sm bg-accent px-3 py-1 text-xs">Browse Files</span>
          <input
            id={id}
            name="cv"
            type="file"
            accept={Object.keys(CV_TYPES).join(',')}
            aria-labelledby={`${id}-label`}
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
      {message && <p id={`${id}-error`} className="mt-1.5 text-sm text-danger">{message}</p>}
    </div>
  )
}
