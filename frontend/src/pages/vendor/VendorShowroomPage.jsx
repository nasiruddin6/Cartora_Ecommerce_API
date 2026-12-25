import { Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import ConfirmModal from '../../components/ui/ConfirmModal'
import { declineButton } from '../../components/vendor-portal/styles'
import DetailsHeader from '../../components/vendor-portal/DetailsHeader'
import VendorNotFound from '../../components/vendor-portal/VendorNotFound'
import { DAYS, formatTime } from '../../components/vendor-signup/hours'
import HoursModal from '../../components/vendor-profile/HoursModal'
import InfoCard from '../../components/vendor-profile/InfoCard'
import PhotoUpload from '../../components/vendor-profile/PhotoUpload'
import ShowroomInfoModal from '../../components/vendor-profile/ShowroomInfoModal'
import { useVendor } from '../../context/vendorContext'
import { categoryLabel } from '../../data/vendorProducts'
import { PATHS } from '../../routes/paths'

const initials = (name) => name.split(/\s+/).map((word) => word[0]).join('').slice(0, 2).toUpperCase()

export default function VendorShowroomPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { getShowroom, updateShowroom, removeShowroom, showrooms } = useVendor()
  const [openModal, setOpenModal] = useState(null)
  const showroom = getShowroom(id)

  if (!showroom) return <VendorNotFound title="Showroom not found" backTo={PATHS.vendorProfile} />

  const close = () => setOpenModal(null)
  const save = (changes) => updateShowroom(showroom.id, changes)
  const hourRows = DAYS.map((day) => {
    const { open, opens, closes } = showroom.hours[day]
    return [day, open ? `${formatTime(opens)} – ${formatTime(closes)}` : 'Closed']
  })

  return (
    <div className="space-y-6">
      <DetailsHeader title="Showroom Details" backTo={PATHS.vendorProfile}>
        {showrooms.length > 1 && (
          <button type="button" onClick={() => setOpenModal('remove')} className={`${declineButton} gap-2`}>
            <Trash2 aria-hidden="true" className="size-4" />
            Remove
          </button>
        )}
      </DetailsHeader>

      <PhotoUpload label="Business Logo" src={showroom.logo} fallback={initials(showroom.name)} onChange={(logo) => save({ logo })} />

      <InfoCard
        title="Showroom’s Information"
        onEdit={() => setOpenModal('info')}
        editLabel="Edit showroom information"
        rows={[
          ['Showroom Name', showroom.name],
          ['Category', showroom.categories.map(categoryLabel).join(', ')],
          ['Address', showroom.address],
        ]}
      />
      <InfoCard title="Showroom Hours" onEdit={() => setOpenModal('hours')} editLabel="Edit showroom hours" rows={hourRows} />

      <p className="text-center text-xs text-white/50">Saved in this browser. Shoppers see the sample showroom until vendors are connected.</p>

      <ShowroomInfoModal open={openModal === 'info'} onClose={close} showroom={showroom} onSave={save} />
      <HoursModal open={openModal === 'hours'} onClose={close} hours={showroom.hours} onSave={(hours) => save({ hours })} />
      <ConfirmModal
        open={openModal === 'remove'}
        onClose={close}
        title="Remove Showroom"
        text={`Remove ${showroom.name}? Customers will no longer be able to pick up orders there.`}
        confirmLabel="Remove"
        tone="danger"
        onConfirm={() => {
          close()
          if (removeShowroom(showroom.id)) navigate(PATHS.vendorProfile, { replace: true })
        }}
      />
    </div>
  )
}
