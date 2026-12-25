import { useParams } from 'react-router'
import StatusBadge from '../../components/dashboard/StatusBadge'
import ChatButton from '../../components/vendor-portal/ChatButton'
import { customerRows } from '../../components/vendor-portal/customerRows'
import DetailCard from '../../components/vendor-portal/DetailCard'
import DetailsHeader from '../../components/vendor-portal/DetailsHeader'
import RequestActions from '../../components/vendor-portal/RequestActions'
import VendorNotFound from '../../components/vendor-portal/VendorNotFound'
import { useVendor } from '../../context/vendorContext'
import { getProduct } from '../../data/products'
import { REQUEST_STATUSES } from '../../data/vendorPortal'
import { PATHS } from '../../routes/paths'
import { formatDateTime } from '../../utils/dates'
import { formatPrice, getSalePrice } from '../../utils/pricing'

export default function VendorRequestDetailsPage() {
  const { id } = useParams()
  const { getRequest } = useVendor()
  const request = getRequest(id)

  if (!request) return <VendorNotFound title="Request not found" backTo={PATHS.vendorRequests} />

  const product = getProduct(request.slug)

  return (
    <div>
      <DetailsHeader title={`Request ${request.number}`} subtitle={`Sent ${formatDateTime(request.requestedAt)}`} backTo={PATHS.vendorRequests}>
        <StatusBadge status={REQUEST_STATUSES[request.status]} />
        <RequestActions request={request} />
        <ChatButton customer={request.customer} />
      </DetailsHeader>
      <div className="grid gap-6 xl:grid-cols-2">
        <div className="space-y-6">
          <img src={product?.image} alt={`Based on ${product?.name}`} className="aspect-square w-full max-w-90 rounded-lg bg-white object-cover" />
          <DetailCard
            title="Request Details"
            rows={[
              ['Based On', product?.name ?? request.slug],
              ['Size', request.size],
              ['Quantity', request.quantity],
              ['Listed Price', product ? formatPrice(getSalePrice(product)) : '—'],
              ['Custom Detail', request.detail],
              request.notes && ['Notes', request.notes],
              request.status === 'accepted' && ['Your Price', `${formatPrice(request.price)} per piece`],
              request.status === 'declined' && ['Your Reason', request.declineReason],
            ]}
          />
        </div>
        <DetailCard title="Customer Details" rows={customerRows(request.customer)} />
      </div>
      <p className="mt-6 text-center text-xs text-white/50">Sample request. Customer details are made up.</p>
    </div>
  )
}
