import { generatePath } from 'react-router'
import { PATHS } from '../../routes/paths'
import MediaCard from '../ui/MediaCard'

export default function VendorCard({ vendor }) {
  return (
    <MediaCard
      title={vendor.owner}
      image={vendor.image}
      to={generatePath(PATHS.vendor, { slug: vendor.slug })}
      actionLabel="View Showroom"
    >
      <p className="mb-1.5 text-brand-light">{vendor.name}</p>
      <p>{vendor.bio}</p>
    </MediaCard>
  )
}
