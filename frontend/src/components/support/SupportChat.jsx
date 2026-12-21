import { useState } from 'react'
import { Headset, SendHorizontal } from 'lucide-react'
import Modal from '../ui/Modal'

export default function SupportChat({ open, onClose }) {
  const [draft, setDraft] = useState('')
  const [messages, setMessages] = useState([])

  // TODO: send messages to the support API once the backend is ready.
  const sendMessage = () => {
    const text = draft.trim()
    if (!text) return
    setMessages((current) => [...current, { id: crypto.randomUUID(), text }])
    setDraft('')
  }

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault()
      sendMessage()
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Support" className="m-auto sm:mr-6 sm:mb-6">
      <div className="flex h-[min(32rem,calc(100dvh-10rem))] flex-col">
        <div aria-live="polite" className="mt-6 flex flex-1 flex-col gap-4 overflow-y-auto">
          <div className="flex items-start gap-3">
            <Headset aria-hidden="true" className="mt-2 size-8 shrink-0 text-brand-light" />
            <p className="rounded-2xl rounded-bl-none bg-field px-5 py-4 text-sm">
              How can I help you?
            </p>
          </div>
          {messages.map(({ id, text }) => (
            <p
              key={id}
              className="max-w-[80%] self-end rounded-2xl rounded-br-none bg-brand px-5 py-3 text-sm wrap-break-word whitespace-pre-wrap"
            >
              {text}
            </p>
          ))}
          {messages.length > 0 && (
            <p className="text-center text-xs text-muted">
              Support chat is not connected yet, so messages are not sent.
            </p>
          )}
        </div>

        <form
          onSubmit={(event) => {
            event.preventDefault()
            sendMessage()
          }}
          className="mt-4 flex items-center gap-3"
        >
          <textarea
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={handleKeyDown}
            rows={2}
            aria-label="Message"
            placeholder="Type a message ..."
            className="flex-1 resize-none rounded-2xl border border-brand bg-[#444349] px-4 py-3 text-base shadow-[0_0_14px_rgb(0_140_200/0.45)] outline-none placeholder:text-white/60 focus:border-brand-light"
          />
          <button
            type="submit"
            aria-label="Send message"
            className="inline-flex size-12 shrink-0 cursor-pointer items-center justify-center rounded-full bg-linear-to-r from-brand-blue to-brand transition-opacity duration-200 hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <SendHorizontal aria-hidden="true" className="size-5" />
          </button>
        </form>
      </div>
    </Modal>
  )
}
