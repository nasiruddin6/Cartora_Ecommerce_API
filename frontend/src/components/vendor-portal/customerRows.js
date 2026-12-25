/** Customer detail rows for orders and requests. */
export const customerRows = (customer, extra = []) => [
  ['Full Name', customer.name],
  ['Country', customer.country],
  ['State', customer.state],
  ['Zip Code', customer.zip],
  ['Street Address', customer.street],
  ['Email', customer.email],
  ['Phone', customer.phone],
  ...extra,
]
