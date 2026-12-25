import { MessageSquareText } from 'lucide-react'
import { generatePath, useNavigate } from 'react-router'
import { useVendor } from '../../context/vendorContext'
import { PATHS } from '../../routes/paths'

/** Opens the conversation with a customer from an order or request page. */
export default function ChatButton({ customer }) {
  const navigate = useNavigate()
  const { startChat } = useVendor()

  return (
    <button
      type="button"
      onClick={() => {
        startChat(customer)
        navigate(generatePath(PATHS.vendorConversation, { id: customer.id }))
      }}
      aria-label={`Message ${customer.name}`}
      className="inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-linear-to-br from-brand-blue to-accent-light transition-opacity duration-200 hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
    >
      <MessageSquareText aria-hidden="true" className="size-5" />
    </button>
  )
}
