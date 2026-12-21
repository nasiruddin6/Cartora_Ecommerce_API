import { getProduct } from '../data/products'

/** An approved design request as one checkout line, at the price the vendor quoted. */
export const getDesignLine = (request) => ({
  id: request.id,
  product: { ...getProduct(request.slug), price: request.price, discount: 0 },
  size: null,
  quantity: 1,
})
