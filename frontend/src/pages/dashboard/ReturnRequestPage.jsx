import { useState } from 'react'
import { generatePath, Navigate, useParams } from 'react-router'
import PromptModal from '../../components/checkout/PromptModal'
import AddressFields from '../../components/dashboard/AddressFields'
import FeeSummary from '../../components/dashboard/FeeSummary'
import ImageUploads from '../../components/dashboard/ImageUploads'
import PageIntro from '../../components/layout/PageIntro'
import PageShell from '../../components/layout/PageShell'
import { useOrders } from '../../context/ordersContext'
import { DELIVERY_CHARGE } from '../../data/checkout'
import { getProduct } from '../../data/products'
import useForm from '../../hooks/useForm'
import { addressValidators, emptyAddress } from '../../utils/address'
import { PATHS } from '../../routes/paths'
import { parseTip } from '../../utils/tips'
import { email, phone, required } from '../../utils/validation'

const FORM_ID = 'return-form'
const sectionHeading = 'bg-linear-to-r from-[#4a9cf5] to-[#a200ff] px-5 py-4 font-medium'

export default function ReturnRequestPage() {
  const { id } = useParams()
  const { getOrder, requestReturn } = useOrders()
  const [images, setImages] = useState([])
  const [tip, setTip] = useState(0)
  const [tipOpen, setTipOpen] = useState(false)
  const line = getOrder(id)

  const { values, setValue, handleSubmit, fieldProps, errors } = useForm({
    initialValues: { reason: '', unused: '', ...emptyAddress('pickup') },
    validators: {
      reason: required('Reason'),
      unused: (value) => (value ? '' : 'Confirm that the product is unused.'),
      ...addressValidators('pickup', { required, email, phone }),
    },
    // TODO: send the return request, photos and pickup address to the returns API.
    // Saving the return sends this page to the Returns tab, through the check below.
    onSubmit: (form) => requestReturn(line.id, { reason: form.reason.trim(), images, tip }),
  })

  // Only delivered orders without a return can be returned.
  if (!line) return <Navigate to={PATHS.dashboard} replace />
  if (line.return) return <Navigate to={`${PATHS.dashboard}?tab=returns`} replace />
  if (line.status !== 'completed') return <Navigate to={generatePath(PATHS.orderDetails, { id })} replace />

  return (
    <PageShell>
      <PageIntro
        backTo={generatePath(PATHS.orderDetails, { id })}
        title="Return"
        text={`Return ${getProduct(line.slug).name} from order ${line.orderNumber}.`}
      />
      <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
        <form id={FORM_ID} onSubmit={handleSubmit} noValidate className="space-y-6">
          <ImageUploads label="Upload Images (optional)" value={images} onChange={setImages} />
          <div>
            <label htmlFor="return-reason" className="mb-2 block text-sm">Reason for the return</label>
            <textarea
              id="return-reason"
              name="reason"
              rows={4}
              value={values.reason}
              onChange={(event) => setValue('reason', event.target.value)}
              aria-invalid={Boolean(errors.reason)}
              placeholder="Write your reason"
              className={`w-full resize-y rounded-lg border bg-field px-4 py-3 outline-none placeholder:text-white/35 focus:border-brand-light ${errors.reason ? 'border-danger' : 'border-white/30'}`}
            />
            {errors.reason && <p className="mt-1.5 text-sm text-danger">{errors.reason}</p>}
          </div>
          <section className="gradient-outline overflow-hidden rounded-lg bg-[#1b0326]/60">
            <h2 className={sectionHeading}>Pickup Address</h2>
            <div className="p-5">
              <AddressFields prefix="pickup" values={values} setValue={setValue} fieldProps={fieldProps} />
            </div>
          </section>
          <div>
            <label className="flex cursor-pointer items-center gap-2 text-sm">
              <input
                type="checkbox"
                name="unused"
                checked={Boolean(values.unused)}
                onChange={(event) => setValue('unused', event.target.checked ? 'yes' : '')}
                aria-invalid={Boolean(errors.unused)}
                className="size-4 accent-brand"
              />
              The product is unused, with its tags and packaging
            </label>
            {errors.unused && <p className="mt-1.5 text-sm text-danger">{errors.unused}</p>}
          </div>
        </form>
        <FeeSummary
          formId={FORM_ID}
          charge={DELIVERY_CHARGE}
          tip={tip}
          onTip={() => setTipOpen(true)}
          onRemoveTip={() => setTip(0)}
          submitLabel="Send Request"
          note="Nothing is charged now. The return goes to the vendor, who checks it first."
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
