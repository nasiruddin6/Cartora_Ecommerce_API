import { useState } from 'react'
import { CalendarHeart, LogOut, Pencil, Settings, Wallet } from 'lucide-react'
import { Link, useLocation } from 'react-router'
import Avatar from '../../components/account/Avatar'
import LogoutModal from '../../components/account/LogoutModal'
import { accountCard } from '../../components/account/styles'
import PageShell from '../../components/layout/PageShell'
import { pillButton } from '../../components/shop/styles'
import { useAccount } from '../../context/accountContext'
import { PATHS } from '../../routes/paths'

const tileStyle =
  'flex flex-col items-center justify-center gap-2 rounded-lg border-2 bg-white/5 py-4 text-sm transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'

const TILES = [
  { label: 'Events', to: PATHS.events, icon: CalendarHeart },
  { label: 'Wallet', to: PATHS.wallet, icon: Wallet },
  { label: 'Settings', to: PATHS.settings, icon: Settings },
]

export default function ProfilePage() {
  const { profile } = useAccount()
  const saved = useLocation().state?.saved
  const [logoutOpen, setLogoutOpen] = useState(false)

  const details = [
    ['User Name', profile.username],
    ['Name', profile.name],
    ['Email Address', profile.email],
    ['Phone Number', profile.phone],
    ['Address', profile.address],
    ['Communication Preference', profile.contactBy === 'phone' ? 'Phone' : 'Email'],
  ]

  return (
    <PageShell>
      <h1 className="font-heading text-2xl font-semibold lg:text-[28px]">Profile Info</h1>
      <div className="mx-auto max-w-120">
        <div className="flex flex-col items-center">
          <Avatar src={profile.avatar} className="size-28" />
          <Link to={PATHS.editProfile} className={`${pillButton} mt-4 h-9 gap-2 rounded-lg px-4 text-xs`}>
            <Pencil aria-hidden="true" className="size-3.5" />
            Edit Profile
          </Link>
        </div>
        {saved && (
          <p role="status" className="mt-6 rounded-lg border border-brand/50 bg-brand/15 px-4 py-3 text-center text-sm">
            Profile saved on this device.
          </p>
        )}

        <nav aria-label="Account" className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {TILES.map(({ label, to, icon: Icon }) => (
            <Link key={to} to={to} className={`${tileStyle} border-white/40 hover:border-brand-light`}>
              <Icon aria-hidden="true" className="size-6" />
              {label}
            </Link>
          ))}
          <button
            type="button"
            onClick={() => setLogoutOpen(true)}
            className={`${tileStyle} cursor-pointer border-danger/50 bg-danger/10 hover:border-danger`}
          >
            <LogOut aria-hidden="true" className="size-6" />
            Log Out
          </button>
        </nav>

        <dl className={`${accountCard} mt-8 space-y-5 p-6`}>
          {details.map(([term, value]) => (
            <div key={term}>
              <dt className="text-sm font-medium">{term}</dt>
              <dd className={`mt-1 text-sm ${value ? 'text-white/65' : 'text-white/35 italic'}`}>
                {value || 'Not added yet'}
              </dd>
            </div>
          ))}
        </dl>
      </div>
      <LogoutModal open={logoutOpen} onClose={() => setLogoutOpen(false)} />
    </PageShell>
  )
}
