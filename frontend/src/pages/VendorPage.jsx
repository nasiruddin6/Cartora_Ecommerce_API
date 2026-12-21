import { useParams } from 'react-router'
import PageShell from '../components/layout/PageShell'
import ShowroomCard from '../components/showroom/ShowroomCard'
import BackButton from '../components/ui/BackButton'
import CardGrid from '../components/ui/CardGrid'
import { getShowroomsByVendor } from '../data/showrooms'
import { getVendor } from '../data/vendors'
import { PATHS } from '../routes/paths'
import MessagePage from './MessagePage'

export default function VendorPage() {
  const { slug } = useParams()
  const vendor = getVendor(slug)

  if (!vendor) {
    return <MessagePage title="Vendor not found" text="This vendor does not exist." />
  }

  return (
    <PageShell>
      <div className="flex items-start gap-4">
        <BackButton fallback={PATHS.vendors} />
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <img
            src={vendor.image}
            alt=""
            className="aspect-[640/436] w-50 shrink-0 rounded-lg object-cover"
          />
          <div>
            <h1 className="text-2xl font-medium">{vendor.owner}</h1>
            <p className="mt-1 text-brand-light">{vendor.name}</p>
            <p className="mt-2 max-w-120 text-sm text-white/60">{vendor.bio}</p>
          </div>
        </div>
      </div>

      <h2 className="mt-12 mb-6 font-heading text-[28px] font-medium lg:text-[32px]">
        All Showrooms
      </h2>
      <CardGrid
        items={getShowroomsByVendor(slug)}
        renderItem={(showroom) => <ShowroomCard showroom={showroom} />}
        emptyText="This vendor has no showrooms yet."
      />
    </PageShell>
  )
}
