const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })

export const formatPrice = (amount) => usd.format(amount)

export const roundToCents = (amount) => Math.round(amount * 100) / 100

export const getSalePrice = ({ price, discount }) => roundToCents(price * (1 - discount / 100))

export const getLineTotal = ({ product, quantity }) =>
  roundToCents(getSalePrice(product) * quantity)

export const getSubtotal = (lines) =>
  roundToCents(lines.reduce((sum, line) => sum + getLineTotal(line), 0))
