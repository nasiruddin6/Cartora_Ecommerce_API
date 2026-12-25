import { useState } from 'react'
import { useVendor } from '../../context/vendorContext'
import { formatPrice } from '../../utils/pricing'
import QuoteModal from './QuoteModal'
import ReasonModal from './ReasonModal'
import { acceptButton, declineButton } from './styles'

/** Accept (with a price) or decline a pending custom request. Answered requests show the answer. */
export default function RequestActions({ request, compact = false }) {
  const { acceptRequest, declineRequest } = useVendor()
  const [openModal, setOpenModal] = useState(null)
  const size = compact ? 'h-8 px-3 text-xs' : ''

  if (request.status === 'accepted') return <span className="text-sm text-emerald-300">Quoted {formatPrice(request.price)}</span>
  if (request.status === 'declined') return <span className="text-sm text-[#ff7d9d]">Declined</span>

  return (
    <div className="inline-flex gap-2">
      <button type="button" onClick={() => setOpenModal('accept')} aria-label={compact ? `Accept ${request.number}` : undefined} className={`${acceptButton} ${size}`}>Accept</button>
      <button type="button" onClick={() => setOpenModal('decline')} aria-label={compact ? `Decline ${request.number}` : undefined} className={`${declineButton} ${size}`}>Decline</button>
      <QuoteModal open={openModal === 'accept'} onClose={() => setOpenModal(null)} request={request} onSubmit={(price) => acceptRequest(request.id, price)} />
      <ReasonModal
        open={openModal === 'decline'}
        onClose={() => setOpenModal(null)}
        text="Give the customer a reason for declining this request."
        onSubmit={(reason) => declineRequest(request.id, reason)}
      />
    </div>
  )
}
