import { roundToCents } from './pricing'

export const MAX_TIP = 500

/** Returns `{ amount }` for a valid tip, or `{ error }`. */
export const parseTip = (input) => {
  const amount = roundToCents(Number(input))
  if (!input.trim() || !(amount > 0)) return { error: 'Enter an amount above $0.' }
  if (amount > MAX_TIP) return { error: `Enter an amount up to $${MAX_TIP}.` }
  return { amount }
}
