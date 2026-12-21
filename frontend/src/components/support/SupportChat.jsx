import { useState } from 'react'
import { Headset } from 'lucide-react'
import MessageComposer from '../chat/MessageComposer'
import Modal from '../ui/Modal'

export default function SupportChat({ open, onClose }) {
  const [messages, setMessages] = useState([])

  // TODO: send messages to the support API once the backend is ready.
  const sendMessage = (text) =>
    setMessages((current) => [...current, { id: crypto.randomUUID(), text }])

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

        <div className="mt-4">
          <MessageComposer onSend={sendMessage} />
        </div>
      </div>
    </Modal>
  )
}
