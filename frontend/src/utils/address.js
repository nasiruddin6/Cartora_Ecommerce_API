import { COUNTRIES } from '../data/regions'

/** Validators for AddressFields, with the same zip rules as checkout. */
export const addressValidators = (prefix, { required, email, phone, withContact = true }) => {
  const zip = (value, values) => {
    if (!value.trim()) return 'Zip code is required.'
    const rules = COUNTRIES[values[`${prefix}Country`]]
    return !rules || rules.zipPattern.test(value.trim()) ? '' : rules.zipHint
  }
  return {
    [`${prefix}Name`]: required('Name'),
    [`${prefix}Location`]: required('Location'),
    [`${prefix}Country`]: required('Country'),
    [`${prefix}State`]: required('State'),
    [`${prefix}Zip`]: zip,
    ...(withContact ? { [`${prefix}Email`]: email, [`${prefix}Phone`]: phone } : {}),
  }
}

export const emptyAddress = (prefix, withContact = true) => ({
  [`${prefix}Name`]: '',
  [`${prefix}Location`]: '',
  [`${prefix}Country`]: '',
  [`${prefix}State`]: '',
  [`${prefix}Zip`]: '',
  ...(withContact ? { [`${prefix}Email`]: '', [`${prefix}Phone`]: '' } : {}),
})
