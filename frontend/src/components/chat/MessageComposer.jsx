import { useState } from 'react'
import { SendHorizontal } from 'lucide-react'

/** Message box that sends with Enter, or the send button. Shift+Enter adds a new line. */
export default function MessageComposer({ onSend }) {
  const [draft, setDraft] = useState('')

  const send = () => {
    const text = draft.trim()
    if (!text) return
    onSend(text)
    setDraft('')
  }

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault()
      send()
    }
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        send()
      }}
      className="flex items-center gap-3"
    >
      <textarea
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={handleKeyDown}
        rows={2}
        aria-label="Message"
        placeholder="Type a message ..."
        className="min-w-0 flex-1 resize-none rounded-2xl border border-brand bg-[#444349] px-4 py-3 text-base shadow-[0_0_14px_rgb(0_140_200/0.45)] outline-none placeholder:text-white/60 focus:border-brand-light"
      />
      <button
        type="submit"
        aria-label="Send message"
        className="inline-flex size-12 shrink-0 cursor-pointer items-center justify-center rounded-full bg-linear-to-r from-brand-blue to-brand transition-opacity duration-200 hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        <SendHorizontal aria-hidden="true" className="size-5" />
      </button>
    </form>
  )
}
