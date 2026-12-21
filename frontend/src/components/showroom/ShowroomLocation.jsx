import { MapPin } from 'lucide-react'

export default function ShowroomLocation({ location }) {
  return (
    <p className="flex items-center gap-1.5">
      <MapPin aria-hidden="true" className="size-4 shrink-0 text-danger" />
      {location}
    </p>
  )
}
