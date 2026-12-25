import { PATHS } from '../../routes/paths'

export const NAV_LINKS = [
  { label: 'Vendors', to: PATHS.vendors },
  { label: 'Showroom', to: PATHS.showroom },
]

export const AUTH_LINKS = {
  signUp: PATHS.register,
  signIn: PATHS.login,
}

export const INBOX_LINKS = [
  { label: 'My Dashboard', to: PATHS.dashboard },
  { label: 'Messages', to: PATHS.messages },
  { label: 'Notifications', to: PATHS.notifications },
  { label: 'My Custom Designs', to: PATHS.customDesigns },
  { label: 'My Profile', to: PATHS.profile },
]
