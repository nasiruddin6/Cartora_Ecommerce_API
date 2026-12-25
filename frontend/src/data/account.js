// Sample wallet used until the payments API is connected.
// The backend must hold the real balance and fees: never trust amounts from the browser.
export const WITHDRAWAL_FEE_PERCENT = 10
export const MIN_WITHDRAWAL = 10

const daysAgo = (days) => Date.now() - days * 24 * 60 * 60_000

export const SAMPLE_WALLET = {
  balance: 1240.5,
  history: [
    { id: 'w1', label: 'Refund for Floral Wrap Dress', amount: 35.7, date: daysAgo(1) },
    { id: 'w2', label: 'Money added by card', amount: 500, date: daysAgo(3) },
    { id: 'w3', label: 'Withdrawal to card', amount: -150, date: daysAgo(6) },
    { id: 'w4', label: 'Refund for Leather Derby Shoes', amount: 60, date: daysAgo(9) },
    { id: 'w5', label: 'Money added by mobile wallet', amount: 200, date: daysAgo(14) },
    { id: 'w6', label: 'Withdrawal to card', amount: -100, date: daysAgo(21) },
  ],
}
