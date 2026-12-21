// Sample checkout rules used until the orders API is connected.
// The backend must recalculate every amount: never trust totals from the browser.
export const DELIVERY_CHARGE = 20

const COUPONS = { CARTORA10: 10 }

/** The coupon shown on the Discounts page. */
export const WELCOME_COUPON = { code: 'CARTORA10', percent: COUPONS.CARTORA10 }

/** Returns `{ code, percent }`, or null when the code is not valid. */
export const findCoupon = (input) => {
  const code = input.trim().toUpperCase()
  return Object.hasOwn(COUPONS, code) ? { code, percent: COUPONS[code] } : null
}
