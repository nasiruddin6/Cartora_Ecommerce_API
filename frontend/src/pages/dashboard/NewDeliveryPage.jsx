import { useState } from 'react'
import { useNavigate } from 'react-router'
import PromptModal from '../../components/checkout/PromptModal'
import AddressFields from '../../components/dashboard/AddressFields'
import FeeSummary from '../../components/dashboard/FeeSummary'
import ImageUploads from '../../components/dashboard/ImageUploads'
import PageIntro from '../../components/layout/PageIntro'
import PageShell from '../../components/layout/PageShell'
import FormField from '../../components/ui/FormField'
import { useOrders } from '../../context/ordersContext'
import { DELIVERY_CHARGE } from '../../data/checkout'
import { DELIVERY_CATEGORIES, WEIGHT_UNITS } from '../../data/orders'
import useForm from '../../hooks/useForm'
import { addressValidators, emptyAddress } from '../../utils/address'
import { PATHS } from '../../routes/paths'
import { roundToCents } from '../../utils/pricing'
import { parseTip } from '../../utils/tips'
import { email, phone, required } from '../../utils/validation'

const FORM_ID = 'delivery-form'
const sectionHeading = 'bg-linear-to-r from-[#4a9cf5] to-[#a200ff] px-5 py-4 font-medium'

const wholeNumber = (label, max) => (value) => {
  const number = Number(value)
  return Number.isInteger(number) && number >= 1 && number <= max ? '' : `Enter ${label} from 1 to ${max}.`
}

const positiveNumber = (value) => (Number(value) > 0 ? '' : 'Enter the weight.')

export default function NewDeliveryPage() {
  const navigate = useNavigate()
  const { addDelivery } = useOrders()
  const [images, setImages] = useState([])
  const [tip, setTip] = useState(0)
  const [tipOpen, setTipOpen] = useState(false)

  const { values, setValue, handleSubmit, fieldProps } = useForm({
    initialValues: {
      category: '',
      items: '1',
      weight: '',
      unit: 'kg',
      ...emptyAddress('pickup', false),
      ...emptyAddress('to'),
    },
    validators: {
      category: required('Category'),
      items: wholeNumber('a number', 50),
      weight: positiveNumber,
      ...addressValidators('pickup', { required, email, phone, withContact: false }),
      ...addressValidators('to', { required, email, phone }),
    },
    // TODO: send the request to the deliveries API, which sets the real charge.
    onSubmit: (form) => {
      addDelivery({
        recipient: form.toName.trim(),
        location: `${form.toLocation.trim()}, ${form.toState}`,
        category: form.category,
        items: Number(form.items),
        weight: `${form.weight} ${form.unit}`,
        total: roundToCents(DELIVERY_CHARGE + tip),
        image: images[0] ?? null,
      })
      navigate(PATHS.deliveries, { replace: true, state: { placed: true } })
    },
  })

  return (
    <PageShell>
      <PageIntro backTo={PATHS.deliveries} title="New Request" text="Request a delivery to send products to your friends." />
      <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
        <form id={FORM_ID} onSubmit={handleSubmit} noValidate className="space-y-6">
          <section className="gradient-outline overflow-hidden rounded-lg bg-[#1b0326]/60">
            <h2 className={sectionHeading}>Product Information</h2>
            <div className="space-y-5 p-5">
              <ImageUploads label="Upload images of the product (optional)" value={images} onChange={setImages} />
              <div className="grid gap-5 sm:grid-cols-2 sm:gap-4">
                <FormField label="Category" options={DELIVERY_CATEGORIES} placeholder="Select category" {...fieldProps('category')} />
                <FormField label="Number of Items" inputMode="numeric" {...fieldProps('items')} />
              </div>
              <div className="grid grid-cols-[1fr_8rem] gap-4">
                <FormField label="Total Weight" inputMode="decimal" placeholder="e.g. 1.5" {...fieldProps('weight')} />
                <div>
                  <label htmlFor="weight-unit" className="mb-2 block text-sm">Unit</label>
                  <select
                    id="weight-unit"
                    value={values.unit}
                    onChange={(event) => setValue('unit', event.target.value)}
                    className="h-12 w-full cursor-pointer rounded-md border border-white/60 bg-transparent px-3 outline-none focus:border-brand-light *:bg-field"
                  >
                    {WEIGHT_UNITS.map((unit) => <option key={unit} value={unit}>{unit}</option>)}
                  </select>
                </div>
              </div>
              <h3 className="pt-2 text-sm font-medium text-white/80">Pick-up Location</h3>
              <AddressFields prefix="pickup" nameLabel="Contact name" withContact={false} values={values} setValue={setValue} fieldProps={fieldProps} />
            </div>
          </section>
          <section className="gradient-outline overflow-hidden rounded-lg bg-[#1b0326]/60">
            <h2 className={sectionHeading}>Delivery Address</h2>
            <div className="p-5">
              <AddressFields prefix="to" nameLabel="Full name" values={values} setValue={setValue} fieldProps={fieldProps} />
            </div>
          </section>
        </form>
        <FeeSummary
          formId={FORM_ID}
          charge={DELIVERY_CHARGE}
          tip={tip}
          onTip={() => setTipOpen(true)}
          onRemoveTip={() => setTip(0)}
          submitLabel="Place Delivery Request"
          note="Nothing is charged now, because deliveries are not connected yet."
        />
      </div>
      <PromptModal
        open={tipOpen}
        onClose={() => setTipOpen(false)}
        title="Tips"
        text="Support your driver with a tip."
        label="Amount in USD"
        placeholder="Enter Amount"
        inputMode="decimal"
        autoComplete="off"
        onSubmit={(input) => {
          const { amount, error } = parseTip(input)
          if (error) return error
          setTip(amount)
        }}
      />
    </PageShell>
  )
}
