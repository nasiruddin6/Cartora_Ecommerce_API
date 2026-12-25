// Remembers who is signing up between the sign up and verification screens.
// Only the role, email and referral code are kept, never the password.
const KEY = 'cartora:signup'

export const saveSignup = ({ role, email, referral }) => {
  try {
    sessionStorage.setItem(KEY, JSON.stringify({ role, email, referral }))
  } catch {
    // Blocked storage only means the next screens fall back to the customer flow.
  }
}

export const readSignup = () => {
  try {
    const value = JSON.parse(sessionStorage.getItem(KEY))
    return value && typeof value === 'object' ? value : {}
  } catch {
    return {}
  }
}

export const clearSignup = () => {
  try {
    sessionStorage.removeItem(KEY)
  } catch {
    // Nothing to clear.
  }
}
