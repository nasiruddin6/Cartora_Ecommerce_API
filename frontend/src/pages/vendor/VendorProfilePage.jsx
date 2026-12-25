import { LogOut, MapPin, Plus, Settings, Wallet } from 'lucide-react'
import { useState } from 'react'
import { generatePath, Link } from 'react-router'
import LogoutModal from '../../components/account/LogoutModal'
import { editButton, vendorCard } from '../../components/vendor-portal/styles'
import InfoCard from '../../components/vendor-profile/InfoCard'
import PersonalInfoModal from '../../components/vendor-profile/PersonalInfoModal'
import PhotoUpload from '../../components/vendor-profile/PhotoUpload'
import { useVendor } from '../../context/vendorContext'
import { showroomImage } from '../../data/vendorAccount'
import { PATHS } from '../../routes/paths'

const iconButton =
  'inline-flex size-10 cursor-pointer items-center justify-center rounded-full transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'

const initials = (name) => name.split(/\s+/).map((word) => word[0]).join('').slice(0, 2).toUpperCase()

export default function VendorProfilePage() {
  const { vendor, profile, updateProfile, showrooms } = useVendor()
  const [editing, setEditing] = useState(false)
  const [logoutOpen, setLogoutOpen] = useState(false)

  const rows = [
    ['User Name', profile.username],
    ['Name', profile.name],
    ['Email', profile.email],
    ['Professional Email', profile.workEmail],
    ['Phone Number', profile.phone],
    ['Address', profile.address],
    ['Communication Preference', profile.contactBy === 'phone' ? 'Phone' : 'Email'],
    ['Bio', profile.bio],
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-heading text-3xl font-semibold">Profile Info</h1>
        <nav aria-label="Account" className="flex gap-3">
          <Link to={PATHS.vendorWallet} aria-label="Wallet" className={`${iconButton} bg-brand hover:bg-brand-hover`}>
            <Wallet aria-hidden="true" className="size-5" />
          </Link>
          <Link to={PATHS.vendorSettings} aria-label="Settings" className={`${iconButton} bg-brand hover:bg-brand-hover`}>
            <Settings aria-hidden="true" className="size-5" />
          </Link>
          <button type="button" onClick={() => setLogoutOpen(true)} aria-label="Log out" className={`${iconButton} bg-danger hover:bg-[#d61f52]`}>
            <LogOut aria-hidden="true" className="size-5" />
          </button>
        </nav>
      </div>

      <PhotoUpload
        label="Profile Picture"
        src={profile.avatar ?? vendor.image}
        fallback={initials(profile.name)}
        onChange={(avatar) => updateProfile({ avatar })}
      />

      <InfoCard title="Personal Information" onEdit={() => setEditing(true)} editLabel="Edit personal information" rows={rows} />

      <section aria-labelledby="showrooms-title" className={`${vendorCard} p-5 sm:p-7`}>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 id="showrooms-title" className="text-lg font-medium">My Showrooms</h2>
          <Link to={PATHS.vendorAddShowroom} className={editButton}>
            <Plus aria-hidden="true" className="size-4" />
            Add Showroom
          </Link>
        </div>
        {showrooms.length > 0 ? (
          <ul className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 xl:grid-cols-3">
            {showrooms.map((showroom) => {
              const cover = showroom.logo ?? showroomImage(showroom.image)
              return (
                <li key={showroom.id} className="flex flex-col overflow-hidden rounded-lg border border-white/15 bg-card">
                  {cover ? (
                    <img src={cover} alt="" className="aspect-video w-full bg-white object-cover" />
                  ) : (
                    <span aria-hidden="true" className="flex aspect-video items-center justify-center bg-linear-to-br from-brand-blue/60 to-brand/60 text-3xl font-semibold">
                      {initials(showroom.name)}
                    </span>
                  )}
                  <div className="flex flex-1 flex-col gap-1 p-4">
                    <h3 className="font-medium">{showroom.name}</h3>
                    <p className="flex items-start gap-1.5 text-xs text-white/60">
                      <MapPin aria-hidden="true" className="mt-px size-3.5 shrink-0 text-danger" />
                      {showroom.address}
                    </p>
                    <Link
                      to={generatePath(PATHS.vendorShowroom, { id: showroom.id })}
                      aria-label={`View info of ${showroom.name}`}
                      className="mt-3 inline-flex h-9 items-center justify-center rounded-lg bg-brand text-sm font-medium transition-colors duration-200 hover:bg-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                    >
                      View Info
                    </Link>
                  </div>
                </li>
              )
            })}
          </ul>
        ) : (
          <p className="py-8 text-center text-white/60">No showrooms yet. Add one so customers can visit and pick up orders.</p>
        )}
      </section>

      <p className="text-center text-xs text-white/50">
        Sample profile. Changes are saved in this browser and do not reach Cartora until sign in is connected.
      </p>

      <PersonalInfoModal open={editing} onClose={() => setEditing(false)} profile={profile} onSave={updateProfile} />
      <LogoutModal open={logoutOpen} onClose={() => setLogoutOpen(false)} />
    </div>
  )
}
