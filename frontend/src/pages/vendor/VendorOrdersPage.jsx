import { generatePath, Link } from 'react-router'
import StatusBadge from '../../components/dashboard/StatusBadge'
import Pagination from '../../components/ui/Pagination'
import ListTools from '../../components/vendor-portal/ListTools'
import OrderStatusSelect from '../../components/vendor-portal/OrderStatusSelect'
import { smallButton, vendorCard } from '../../components/vendor-portal/styles'
import { td, th } from '../../components/vendor-portal/table'
import { useVendor } from '../../context/vendorContext'
import { ORDER_FILTERS, PAGE_SIZE, RETURN_STATUSES } from '../../data/vendorPortal'
import useListParams from '../../hooks/useListParams'
import { PATHS } from '../../routes/paths'
import { formatDateTime } from '../../utils/dates'
import { matchesSearch } from '../../utils/search'

const TABS = [
  ['orders', 'Orders'],
  ['returns', 'Returns'],
]

const RETURN_FILTERS = Object.entries(RETURN_STATUSES).map(([value, { label }]) => [value, label])

/** Every order and return of the shop, with status filter, search and pages. */
export default function VendorOrdersPage() {
  const { orders, returns, setOrderStatus } = useVendor()
  const params = useListParams()
  const tab = params.get('tab') === 'returns' ? 'returns' : 'orders'
  const isReturns = tab === 'returns'
  const filters = isReturns ? RETURN_FILTERS : ORDER_FILTERS
  const filter = filters.some(([value]) => value === params.get('status')) ? params.get('status') : ''
  const query = params.get('q').trim()

  const matches = (isReturns ? returns : orders).filter(
    (order) =>
      (!filter || (isReturns ? order.return.status : order.status) === filter) &&
      (!query || matchesSearch(query, [order.orderNumber, order.customer.name])),
  )
  const pageCount = Math.max(1, Math.ceil(matches.length / PAGE_SIZE))
  const page = Math.min(pageCount, Math.max(1, Number.parseInt(params.get('page'), 10) || 1))
  const shown = matches.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  return (
    <div>
      <h1 className="sr-only">Order History</h1>
      <div role="tablist" aria-label="Order lists" className="mx-auto mb-6 flex w-fit rounded-lg bg-white/15 p-1">
        {TABS.map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => params.replaceAll(id === 'orders' ? {} : { tab: id })}
            className={`h-9 w-32 cursor-pointer rounded-md text-sm font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-brand ${tab === id ? 'bg-brand' : 'text-white/75 hover:text-white'}`}
          >
            {label}
            {id === 'returns' && returns.some(({ return: item }) => item.status === 'requested') && (
              <span className="ml-1.5 inline-block size-2 rounded-full bg-amber-300" aria-label="(new requests)" />
            )}
          </button>
        ))}
      </div>

      <section role="tabpanel" aria-label={isReturns ? 'Returns' : 'Orders'} className={vendorCard}>
        <ListTools
          key={tab}
          filters={filters}
          filter={filter}
          onFilter={(value) => params.set({ status: value })}
          query={query}
          onSearch={(value) => params.set({ q: value })}
          searchLabel={isReturns ? 'Search returns' : 'Search orders'}
        />
        <div className="overflow-x-auto">
          <table className="w-full min-w-170">
            <thead className="border-y border-white/30 bg-white/5">
              <tr>
                <th scope="col" className={th}>Order</th>
                <th scope="col" className={th}>{isReturns ? 'Requested' : 'Date & Time'}</th>
                <th scope="col" className={th}>Customer</th>
                <th scope="col" className={th}>{isReturns ? 'Return Status' : 'Order Status'}</th>
                <th scope="col" className={`${th} text-right`}><span className="sr-only">Action</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {shown.map((order) => (
                <tr key={order.id}>
                  <td className={`${td} font-medium`}>{order.orderNumber}</td>
                  <td className={`${td} text-white/75`}>{formatDateTime(isReturns ? order.return.requestedAt : order.placedAt)}</td>
                  <td className={td}>{order.customer.name}</td>
                  <td className={td}>
                    {isReturns ? (
                      <StatusBadge status={RETURN_STATUSES[order.return.status]} />
                    ) : (
                      <OrderStatusSelect order={order} onChange={(status) => setOrderStatus(order.id, status)} />
                    )}
                  </td>
                  <td className={`${td} text-right`}>
                    <Link
                      to={generatePath(isReturns ? PATHS.vendorReturn : PATHS.vendorOrder, { id: order.id })}
                      aria-label={`View details of ${order.orderNumber}`}
                      className={smallButton}
                    >
                      View Details
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {shown.length === 0 && (
            <p className="px-5 py-12 text-center text-white/60">
              {query || filter ? 'Nothing matches this search or filter.' : isReturns ? 'No return requests yet.' : 'No orders yet.'}
            </p>
          )}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
          <Pagination page={page} pageCount={pageCount} onChange={(next) => params.set({ page: next })} label={isReturns ? 'Return pages' : 'Order pages'} />
          <p className="ml-auto text-sm text-white/55">{matches.length} {matches.length === 1 ? 'result' : 'results'}</p>
        </div>
      </section>
      <p className="mt-4 text-center text-xs text-white/50">Orders and returns are samples. Changes are saved in this browser until orders are connected.</p>
    </div>
  )
}
