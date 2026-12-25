import { useEffect, useRef, useState } from 'react'
import { Camera, Upload } from 'lucide-react'
import { toSquareDataUrl } from '../../utils/images'
import Modal from '../ui/Modal'

const PHOTO_SIZE = 480

const NO_CAMERA = 'This browser cannot open the camera. Choose a photo instead.'

/** Mounted only while the dialog is open, so each opening starts fresh. */
function CameraBody({ onClose, onCapture }) {
  const videoRef = useRef(null)
  const [error, setError] = useState(() => (navigator.mediaDevices?.getUserMedia ? '' : NO_CAMERA))
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (!navigator.mediaDevices?.getUserMedia) return undefined
    let stream
    let cancelled = false
    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: 'user', width: { ideal: 1280 } }, audio: false })
      .then((media) => {
        if (cancelled) return media.getTracks().forEach((track) => track.stop())
        stream = media
        videoRef.current.srcObject = media
      })
      .catch(() => {
        if (!cancelled) setError('The camera is not available or access was blocked. Choose a photo instead.')
      })

    return () => {
      cancelled = true
      stream?.getTracks().forEach((track) => track.stop())
    }
  }, [])

  const capture = () => {
    const video = videoRef.current
    const side = Math.min(video.videoWidth, video.videoHeight)
    const canvas = document.createElement('canvas')
    canvas.width = PHOTO_SIZE
    canvas.height = PHOTO_SIZE
    const context = canvas.getContext('2d')
    // Mirror the picture so it matches the preview the vendor saw.
    context.translate(PHOTO_SIZE, 0)
    context.scale(-1, 1)
    context.drawImage(video, (video.videoWidth - side) / 2, (video.videoHeight - side) / 2, side, side, 0, 0, PHOTO_SIZE, PHOTO_SIZE)
    onCapture(canvas.toDataURL('image/jpeg', 0.85))
    onClose()
  }

  const choose = async (file) => {
    if (!file) return
    if (!file.type.startsWith('image/')) return setError('Choose a JPG, PNG or WebP photo.')
    try {
      onCapture(await toSquareDataUrl(file, PHOTO_SIZE))
      onClose()
    } catch {
      setError('This photo could not be read. Try another one.')
    }
  }

  return (
    <div className="mt-5">
      {!error && (
        <div className="relative mx-auto aspect-square w-full max-w-80 overflow-hidden rounded-full bg-black">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            onLoadedMetadata={() => setReady(true)}
            className="size-full -scale-x-100 object-cover"
          />
          {!ready && <p className="absolute inset-0 flex items-center justify-center text-sm text-white/60">Starting camera…</p>}
        </div>
      )}
      {error && <p role="alert" className="rounded-lg bg-white/5 px-4 py-3 text-center text-sm text-white/75">{error}</p>}
      <div className="mt-6 grid gap-3">
        {!error && (
          <button
            type="button"
            onClick={capture}
            disabled={!ready}
            className="inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-xl bg-brand font-medium transition-colors duration-200 hover:bg-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Camera aria-hidden="true" className="size-5" />
            Capture
          </button>
        )}
        <label className={`inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-xl font-medium transition-colors duration-200 has-focus-visible:outline-2 has-focus-visible:outline-brand ${error ? 'bg-brand hover:bg-brand-hover' : 'bg-white/10 hover:bg-white/20'}`}>
          <Upload aria-hidden="true" className="size-5" />
          Choose a Photo
          <input type="file" accept="image/jpeg,image/png,image/webp" capture="user" onChange={(event) => choose(event.target.files[0])} className="sr-only" />
        </label>
      </div>
    </div>
  )
}

/**
 * Takes a selfie with the device camera. When there is no camera, or access is
 * refused, the vendor can choose a photo instead. Returns a small data URL.
 */
export default function CameraModal({ open, onClose, onCapture }) {
  return (
    <Modal open={open} onClose={onClose} title="Take a Selfie">
      {open && <CameraBody onClose={onClose} onCapture={onCapture} />}
    </Modal>
  )
}
