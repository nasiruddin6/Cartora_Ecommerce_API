import { useState } from 'react'
import { MapPin, ShoppingBag } from 'lucide-react'
import { useNavigate, useSearchParams } from 'react-router'
import DeliveryMethod from '../../components/checkout/DeliveryMethod'
import OrderSummary from '../../components/checkout/OrderSummary'
import PageIntro from '../../components/layout/PageIntro'
import PageShell from '../../components/layout/PageShell'
import EmptyState from '../../components/ui/EmptyState'
import FormField from '../../components/ui/FormField'
import { useInbox } from '../../context/inboxContext'
import { useOrders } from '../../context/ordersContext'
import { useShop } from '../../context/shopContext'
import { DELIVERY_CHARGE } from '../../data/checkout'
import { COUNTRIES } from '../../data/regions'
import useForm from '../../hooks/useForm'
import { PATHS } from '../../routes/paths'
import { getDesignLine } from '../../utils/designs'
import { getSubtotal, roundToCents } from '../../utils/pricing'
import { email, phone, required } from '../../utils/validation'

const FORM_ID = 'checkout-form'

const zip = (value, { country }) => {
  if (!value.trim()) return 'Zip code is required.'
  const rules = COUNTRIES[country]
  return !rules || rules.zipPattern.test(value.trim()) ? '' : rules.zipHint
}

const CONTACT_VALIDATORS = { fullName: required('Full name'), email, phone }
const DELIVERY_VALIDATORS = {
  fullName: required('Full name'),
  address: required('Address'),
  country: required('Country'),
  state: required('State'),
  zip,
  email,
  phone,
}

export default function CheckoutPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { cartLines, removeFromCart } = useShop()
  const { designRequests, markOrdered } = useInbox()
  const { addOrder } = useOrders()
  const [method, setMethod] = useState('delivery')
  const [coupon, setCoupon] = useState(null)
  const [tip, setTip] = useState(0)

  // `?design=id` orders an approved design request and `?item=id` one cart item.
  // Without either, the whole cart is used.
  const onlyItem = searchParams.get('item')
  const design = designRequests.find(
    ({ id, status }) => id === searchParams.get('design') && status === 'approved',
  )
  let lines = cartLines
  if (design) lines = [getDesignLine(design)]
  else if (onlyItem) lines = cartLines.filter(({ id }) => id === onlyItem)

  const isDelivery = method === 'delivery'
  const subtotal = getSubtotal(lines)
  const delivery = isDelivery ? DELIVERY_CHARGE : 0
  const appliedTip = isDelivery ? tip : 0
  const discount = coupon ? roundToCents((subtotal * coupon.percent) / 100) : 0
  const totals = {
    subtotal,
    delivery,
    tip: appliedTip,
    discount,
    total: roundToCents(subtotal + delivery + appliedTip - discount),
  }

  // TODO: create the order and start the payment through the API once the backend is ready.
  const placeOrder = async () => {
    // Prices are kept with the order, as a quoted design costs more than the listed product.
    const items = lines.map(({ id, product, size, quantity }) => ({
      id,
      slug: product.slug,
      size,
      quantity,
      price: product.price,
      discount: product.discount,
    }))
    // Leave this page before emptying the cart, so the empty state never flashes.
    const orderNumber = addOrder({ items, method })
    await navigate(PATHS.orderPlaced, {
      replace: true,
      state: { order: { items, totals, orderNumber } },
    })
    if (design) markOrdered(design.id)
    else removeFromCart(...items.map(({ id }) => id))
  }

  const { values, setValue, handleSubmit, fieldProps } = useForm({
    initialValues: {
      fullName: '',
      address: '',
      country: 'Bangladesh',
      state: '',
      zip: '',
      email: '',
      phone: '',
    },
    validators: isDelivery ? DELIVERY_VALIDATORS : CONTACT_VALIDATORS,
    onSubmit: placeOrder,
  })

  const handleCountryChange = (event) => {
    setValue('country', event.target.value)
    setValue('state', '')
    setValue('zip', '')
  }

  return (
    <PageShell>
      <PageIntro
        backTo={design ? PATHS.customDesigns : PATHS.cart}
        title="Checkout"
        text="One step away from your dream purchase."
      />
      {lines.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title="Nothing to check out"
          text="Add a product to your cart first."
        />
      ) : (
        <div className="grid gap-8 lg:grid-cols-[1fr_385px] lg:gap-10">
          <div>
            <DeliveryMethod value={method} onChange={setMethod} />
            <form
              id={FORM_ID}
              onSubmit={handleSubmit}
              noValidate
              aria-labelledby="address-title"
              className="gradient-outline mt-6 overflow-hidden rounded-lg bg-[#1b0326]/60"
            >
              <h2
                id="address-title"
                className="bg-linear-to-r from-[#4a9cf5] to-[#a200ff] px-6 py-5 text-xl font-medium"
              >
                {isDelivery ? 'Delivery Address' : 'Pick Up Details'}
              </h2>
              <div className="space-y-6 p-5 sm:p-6">
                {!isDelivery && (
                  <p className="text-white/70">Collect each item from its vendor’s showroom.</p>
                )}
                <FormField label="Full name" autoComplete="name" {...fieldProps('fullName')} />
                {isDelivery && (
                  <>
                    <FormField
                      label="Address"
                      icon={MapPin}
                      placeholder="House, road and area"
                      autoComplete="street-address"
                      {...fieldProps('address')}
                    />
                    <div className="grid gap-6 sm:grid-cols-3 sm:gap-4">
                      <FormField
                        label="Country / Region"
                        options={Object.keys(COUNTRIES)}
                        placeholder="Select country"
                        autoComplete="country-name"
                        {...fieldProps('country')}
                        onChange={handleCountryChange}
                      />
                      <FormField
                        label="State / Division"
                        options={COUNTRIES[values.country]?.states ?? []}
                        placeholder="Select state"
                        disabled={!values.country}
                        autoComplete="address-level1"
                        {...fieldProps('state')}
                      />
                      <FormField
                        label="Zip Code"
                        inputMode="numeric"
                        autoComplete="postal-code"
                        {...fieldProps('zip')}
                      />
                    </div>
                  </>
                )}
                <div className="grid gap-6 sm:grid-cols-2 sm:gap-4">
                  <FormField label="Email" type="email" autoComplete="email" {...fieldProps('email')} />
                  <FormField label="Phone" type="tel" autoComplete="tel" {...fieldProps('phone')} />
                </div>
              </div>
            </form>
          </div>

          <OrderSummary
            formId={FORM_ID}
            lines={lines}
            totals={totals}
            coupon={coupon}
            onCouponChange={setCoupon}
            tip={appliedTip}
            onTipChange={setTip}
            canTip={isDelivery}
          />
        </div>
      )}
    </PageShell>
  )
}
