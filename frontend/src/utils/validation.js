// Each validator returns an error message, or '' when the value is valid.

export const required = (label) => (value) =>
  value.trim() ? '' : `${label} is required.`

export const email = (value) => {
  if (!value.trim()) return 'Email address is required.'
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
    ? ''
    : 'Enter a valid email address.'
}

export const username = (value) => {
  if (!value.trim()) return 'User name is required.'
  return /^[\w.]{3,30}$/.test(value.trim())
    ? ''
    : 'Use 3 to 30 letters, numbers, dots or underscores.'
}

export const phone = (value) => {
  if (!value.trim()) return 'Phone number is required.'
  return /^\+?\d{7,15}$/.test(value.replace(/[\s()-]/g, ''))
    ? ''
    : 'Enter a valid phone number.'
}

export const newPassword = (value) => {
  if (!value) return 'Password is required.'
  return value.length >= 8 && /[a-z]/i.test(value) && /\d/.test(value)
    ? ''
    : 'Use at least 8 characters, with letters and numbers.'
}

export const confirmPassword = (value, values) => {
  if (!value) return 'Confirm your password.'
  return value === values.password ? '' : 'Passwords do not match.'
}
