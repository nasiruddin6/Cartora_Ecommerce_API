import { validateHours } from '../vendor-signup/hours'
import { SHOWROOM_NAME_MAX } from '../../data/vendorAccount'

export const SHOWROOM_VALIDATORS = {
  name: (value) => {
    const length = value.trim().length
    if (length === 0) return 'Showroom name is required.'
    if (length < 3) return 'Use at least 3 characters.'
    return length > SHOWROOM_NAME_MAX ? `Use up to ${SHOWROOM_NAME_MAX} characters.` : ''
  },
  categories: (value) => (value.length > 0 ? '' : 'Choose at least one category.'),
  address: (value) => (value.trim().length >= 5 ? '' : 'Enter the showroom address.'),
}

/** Hours errors keyed by day (and `all`), or null when the hours are fine. */
export const hoursError = (hours) => {
  const errors = validateHours(hours)
  return Object.keys(errors).length > 0 ? errors : null
}
