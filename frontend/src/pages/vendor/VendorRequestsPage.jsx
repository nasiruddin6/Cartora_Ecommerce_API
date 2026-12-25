import { generatePath, Link } from 'react-router'
import StatusBadge from '../../components/dashboard/StatusBadge'
import Pagination from '../../components/ui/Pagination'
import ListTools from '../../components/vendor-portal/ListTools'
import RequestActions from '../../components/vendor-portal/RequestActions'
import { smallButton, vendorCard } from '../../components/vendor-portal/styles'
import { td, th } from '../../components/vendor-portal/table'
import { useVendor } from '../../context/vendorContext'
import { PAGE_SIZE, REQUEST_STATUSES } from '../../data/vendorPortal'
import useListParams from '../../hooks/useListParams'
import { PATHS } from '../../routes/paths'
import { formatDateTime } from '../../utils/dates'
import { matchesSearch } from '../../utils/search'

const FILTERS = Object.entries(REQUEST_STATUSES).map(([value, { label }]) => [value, label])

/** Custom design requests from customers. */
export default function VendorRequestsPage() {
  const { requests } = useVendor()
  const params = useListParams()
  const filter = FILTERS.some(([value]) => value === params.get('status')) ? params.get('status') : ''
  const query = params.get('q').trim()

  const matches = requests.filter(
    (request) => (!filter || request.status === filter) && (!query || matchesSearch(query, [request.number, request.customer.name])),
  )
  const pageCount = Math.max(1, Math.ceil(matches.length / PAGE_SIZE))
  const page = Math.min(pageCount, Math.max(1, Number.parseInt(params.get('page'), 10) || 1))
  const shown = matches.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  return (
    <div>
      <h1 className="mb-5 font-heading text-3xl font-semibold">Custom Requests</h1>
      <section className={vendorCard}>
        <ListTools filters={FILTERS} filter={filter} onFilter={(value) => params.set({ status: value })} query={query} onSearch={(value) => params.set({ q: value })} searchLabel="Search requests" placeholder="Search request or customer" />
        <div className="overflow-x-auto">
          <table className="w-full min-w-180">
            <thead className="border-y border-white/30 bg-white/5">
              <tr>
                <th scope="col" className={th}>Request</th>
                <th scope="col" className={th}>Date</th>
                <th scope="col" className={th}>Customer</th>
                <th scope="col" className={th}>Status</th>
                <th scope="col" className={th}><span className="sr-only">View</span></th>
                <th scope="col" className={th}>Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {shown.map((request) => (
                <tr key={request.id}>
                  <td className={`${td} font-medium`}>{request.number}</td>
                  <td className={`${td} text-white/75`}>{formatDateTime(request.requestedAt)}</td>
                  <td className={td}>{request.customer.name}</td>
                  <td className={td}><StatusBadge status={REQUEST_STATUSES[request.status]} /></td>
                  <td className={td}>
                    <Link to={generatePath(PATHS.vendorRequest, { id: request.id })} aria-label={`View details of ${request.number}`} className={smallButton}>
                      View Details
                    </Link>
                  </td>
                  <td className={td}><RequestActions request={request} compact /></td>
                </tr>
              ))}
            </tbody>
          </table>
          {shown.length === 0 && <p className="px-5 py-12 text-center text-white/60">{query || filter ? 'Nothing matches this search or filter.' : 'No custom requests yet.'}</p>}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
          <Pagination page={page} pageCount={pageCount} onChange={(next) => params.set({ page: next })} label="Request pages" />
          <p className="ml-auto text-sm text-white/55">{matches.length} {matches.length === 1 ? 'result' : 'results'}</p>
        </div>
      </section>
      <p className="mt-4 text-center text-xs text-white/50">Requests are samples. Prices and replies are saved in this browser and not sent to customers yet.</p>
    </div>
  )
}
