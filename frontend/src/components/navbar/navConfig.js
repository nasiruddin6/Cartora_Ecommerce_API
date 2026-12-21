import { PATHS } from '../../routes/paths'

export const NAV_LINKS = [
  { label: 'Vendors', to: PATHS.vendors },
  { label: 'Showroom', to: PATHS.showroom },
]

export const AUTH_LINKS = {
  signUp: PATHS.register,
  signIn: PATHS.login,
}
