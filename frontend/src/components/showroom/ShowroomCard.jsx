import { generatePath } from 'react-router'
import { PATHS } from '../../routes/paths'
import MediaCard from '../ui/MediaCard'
import ShowroomLocation from './ShowroomLocation'

export default function ShowroomCard({ showroom }) {
  return (
    <MediaCard
      title={showroom.name}
      image={showroom.image}
      to={generatePath(PATHS.showroomDetails, { slug: showroom.slug })}
      actionLabel="View Details"
    >
      <ShowroomLocation location={showroom.location} />
    </MediaCard>
  )
}
