import { useEffect, useRef, useState } from 'react'
import { generatePath, Link } from 'react-router'
import { useInbox } from '../../context/inboxContext'
import { PATHS } from '../../routes/paths'
import { formatTime } from '../../utils/dates'
import { pillButton } from '../shop/styles'
import BackButton from '../ui/BackButton'
import ConfirmModal from '../ui/ConfirmModal'
import FileDrop from '../ui/FileDrop'
import MessageComposer from './MessageComposer'

/** One conversation with a vendor. `product` is the product the shopper came from, if any. */
export default function ChatPanel({ vendor, product }) {
  const { conversations, sendMessage } = useInbox()
  const messages = conversations[vendor.slug] ?? []
  const listRef = useRef(null)
  const [uploadOpen, setUploadOpen] = useState(false)
  const [design, setDesign] = useState(null)
  const [uploadError, setUploadError] = useState('')

  useEffect(() => {
    listRef.current.scrollTop = listRef.current.scrollHeight
  }, [messages.length])

  const closeUpload = () => {
    setUploadOpen(false)
    setUploadError('')
  }

  const sendDesign = () => {
    if (!design) return setUploadError('Choose an image to upload.')
    sendMessage(vendor.slug, { text: '', image: design })
    setDesign(null)
    closeUpload()
  }

  return (
    <section
      aria-label={`Conversation with ${vendor.name}`}
      className="flex h-[min(46rem,calc(100dvh-7rem))] min-h-120 flex-col overflow-hidden rounded-xl border border-accent-light/70 bg-[#1b0326]/60"
    >
      <header className="flex items-center gap-3 border-b border-white/15 bg-white/5 px-4 py-3">
        <div className="lg:hidden">
          <BackButton fallback={PATHS.messages} />
        </div>
        <img src={vendor.image} alt="" className="size-11 shrink-0 rounded-full object-cover" />
        <div className="min-w-0">
          <h2 className="truncate font-medium">{vendor.name}</h2>
          <p className="truncate text-xs text-white/55">{vendor.owner}</p>
        </div>
      </header>

      {product && (
        <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3">
          <img src={product.image} alt="" className="size-12 shrink-0 rounded-sm object-cover" />
          <p className="min-w-0 flex-1 text-sm">
            <span className="block text-white/55">Asking about</span>
            <Link
              to={generatePath(PATHS.product, { slug: product.slug })}
              className="block truncate rounded-sm transition-colors duration-200 hover:text-brand-light focus-visible:outline-2 focus-visible:outline-brand"
            >
              {product.name}
            </Link>
          </p>
          {product.customizable && (
            <Link
              to={generatePath(PATHS.customDesignRequest, { slug: product.slug })}
              className={`${pillButton} h-9 shrink-0 px-4 text-xs`}
            >
              Request Design
            </Link>
          )}
        </div>
      )}

      <div ref={listRef} aria-live="polite" className="flex flex-1 flex-col gap-4 overflow-y-auto p-4">
        {messages.length === 0 && (
          <p className="m-auto max-w-72 text-center text-sm text-white/55">
            Say hello to {vendor.name}. Ask about sizes, fabrics or a custom design.
          </p>
        )}
        {messages.map(({ id, mine, text, image, sentAt }) => (
          <div key={id} className={`flex max-w-[85%] flex-col gap-1 sm:max-w-[70%] ${mine ? 'items-end self-end' : 'items-start'}`}>
            {image ? (
              <img src={image.url} alt={`Design: ${image.name}`} className="max-h-60 rounded-2xl object-contain" />
            ) : (
              <p
                className={`rounded-2xl px-4 py-3 text-sm wrap-break-word whitespace-pre-wrap ${
                  mine ? 'rounded-br-none bg-white/15' : 'rounded-bl-none bg-brand/35'
                }`}
              >
                {text}
              </p>
            )}
            <span className="text-[11px] text-white/45">{formatTime(sentAt)}</span>
          </div>
        ))}
        {messages.some(({ local }) => local) && (
          <p className="text-center text-xs text-white/50">
            Messages are not connected yet, so the vendor does not receive them.
          </p>
        )}
      </div>

      <div className="border-t border-white/10 p-4">
        <MessageComposer onSend={(text) => sendMessage(vendor.slug, { text })} />
        <div className="mt-3 flex justify-end">
          <button type="button" onClick={() => setUploadOpen(true)} className={`${pillButton} h-9 rounded-lg px-4 text-xs`}>
            Upload Design
          </button>
        </div>
      </div>

      <ConfirmModal
        open={uploadOpen}
        onClose={closeUpload}
        title="Upload the Design You’d Like to Customize"
        confirmLabel="Upload"
        onConfirm={sendDesign}
      >
        <div className="mt-6">
          <FileDrop
            label="Choose a design"
            value={design}
            onChange={(next) => {
              setDesign(next)
              setUploadError('')
            }}
            error={uploadError}
          />
        </div>
      </ConfirmModal>
    </section>
  )
}
