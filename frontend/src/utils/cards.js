// Card checks for the add card form. Full card numbers and CVCs are never stored.
export const digitsOnly = (value) => value.replace(/\D/g, '')

export const detectBrand = (digits) => {
  if (/^4/.test(digits)) return 'Visa'
  if (/^(5[1-5]|2[2-7])/.test(digits)) return 'Mastercard'
  if (/^3[47]/.test(digits)) return 'Amex'
  return null
}

/** Groups digits in fours, or 4-6-5 for Amex, while the shopper types. */
export const formatCardNumber = (value) => {
  const digits = digitsOnly(value).slice(0, 19)
  if (detectBrand(digits) === 'Amex') {
    return [digits.slice(0, 4), digits.slice(4, 10), digits.slice(10, 15)].filter(Boolean).join(' ')
  }
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ')
}

export const formatExpiry = (value) => {
  const digits = digitsOnly(value).slice(0, 4)
  return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits
}

const passesLuhn = (digits) => {
  let sum = 0
  for (let index = 0; index < digits.length; index += 1) {
    let digit = Number(digits[digits.length - 1 - index])
    if (index % 2 === 1) {
      digit *= 2
      if (digit > 9) digit -= 9
    }
    sum += digit
  }
  return sum % 10 === 0
}

export const cardNumber = (value) => {
  const digits = digitsOnly(value)
  if (!digits) return 'Card number is required.'
  return digits.length >= 13 && digits.length <= 19 && passesLuhn(digits)
    ? ''
    : 'Enter a valid card number.'
}

/** Splits "MM/YY" into numbers, or returns null when it is not a real month. */
export const parseExpiry = (value) => {
  const match = /^(\d{2})\/(\d{2})$/.exec(value.trim())
  if (!match) return null
  const month = Number(match[1])
  return month >= 1 && month <= 12 ? { month, year: 2000 + Number(match[2]) } : null
}

export const expiry = (value) => {
  if (!value.trim()) return 'Expiry date is required.'
  const parsed = parseExpiry(value)
  if (!parsed) return 'Enter the date as MM/YY.'
  const now = new Date()
  const expired =
    parsed.year < now.getFullYear() ||
    (parsed.year === now.getFullYear() && parsed.month < now.getMonth() + 1)
  return expired ? 'This card has expired.' : ''
}

export const cvc = (value, values) => {
  const length = detectBrand(digitsOnly(values.number)) === 'Amex' ? 4 : 3
  if (!value.trim()) return 'CVC is required.'
  return new RegExp(`^\\d{${length}}$`).test(value.trim()) ? '' : `Enter the ${length}-digit code.`
}
