import { useParams } from 'react-router'
import ChatButton from '../../components/vendor-portal/ChatButton'
import { customerRows } from '../../components/vendor-portal/customerRows'
import DetailCard from '../../components/vendor-portal/DetailCard'
import DetailsHeader from '../../components/vendor-portal/DetailsHeader'
import OrderStatusSelect from '../../components/vendor-portal/OrderStatusSelect'
import VendorNotFound from '../../components/vendor-portal/VendorNotFound'
import { useVendor } from '../../context/vendorContext'
import { getProduct } from '../../data/products'
import { orderTotal } from '../../data/vendorPortal'
import { PATHS } from '../../routes/paths'
import { formatDateTime } from '../../utils/dates'
import { formatPrice, getSalePrice } from '../../utils/pricing'

export default function VendorOrderDetailsPage() {
  const { id } = useParams()
  const { getOrder, setOrderStatus } = useVendor()
  const order = getOrder(id)

  if (!order) return <VendorNotFound title="Order not found" backTo={PATHS.vendorOrders} />

  return (
    <div>
      <DetailsHeader title={`Order ${order.orderNumber}`} subtitle={`Placed ${formatDateTime(order.placedAt)}`} backTo={PATHS.vendorOrders}>
        <span className="text-sm text-white/60">Status</span>
        <OrderStatusSelect order={order} onChange={(status) => setOrderStatus(order.id, status)} />
        <ChatButton customer={order.customer} />
      </DetailsHeader>

      <div className="grid gap-6 xl:grid-cols-2">
        <div className="space-y-6">
          {order.items.map((item) => {
            const product = getProduct(item.slug)
            return (
              <div key={`${item.slug}-${item.size}`} className="grid gap-4 sm:grid-cols-[160px_1fr] xl:grid-cols-1 2xl:grid-cols-[180px_1fr]">
                <img src={product?.image} alt={product?.name ?? ''} className="aspect-square w-full rounded-lg bg-white object-cover sm:w-40 xl:w-full 2xl:w-45" />
                <DetailCard
                  title={order.items.length > 1 ? product?.name ?? 'Item' : 'Order Details'}
                  rows={[
                    ['Product Name', product?.name ?? item.slug],
                    item.size && ['Size', item.size],
                    ['Quantity', item.quantity],
                    ['Price', formatPrice(getSalePrice(item))],
                    ['Subtotal', formatPrice(getSalePrice(item) * item.quantity)],
                  ]}
                />
              </div>
            )
          })}
          {order.items.length > 1 && <DetailCard title="Order Total" rows={[['Items', order.items.length], ['Total', formatPrice(orderTotal(order))]]} />}
        </div>
        <DetailCard
          title="Customer Details"
          rows={customerRows(order.customer, [
            ['Delivery', order.method === 'pickup' ? 'Pick up at the showroom' : 'Home delivery'],
            ['Payment Method', order.payment],
          ])}
        />
      </div>
      <p className="mt-6 text-center text-xs text-white/50">Sample order. Customer details are made up.</p>
    </div>
  )
}
