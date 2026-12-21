import { useState } from 'react'
import { Check } from 'lucide-react'
import { generatePath, useNavigate, useParams, useSearchParams } from 'react-router'
import MeasurementsMenu from '../components/designs/MeasurementsMenu'
import MeasurementsModal from '../components/designs/MeasurementsModal'
import PageHeader from '../components/layout/PageHeader'
import PageShell from '../components/layout/PageShell'
import FileDrop from '../components/ui/FileDrop'
import SubmitButton from '../components/ui/SubmitButton'
import { useInbox } from '../context/inboxContext'
import { MEASUREMENTS } from '../data/measurements'
import { getByVendor, getProduct } from '../data/products'
import { PATHS } from '../routes/paths'
import MessagePage from './MessagePage'

// Garments a tailor can measure for. Shoes, rings and home goods have no measurements.
const MEASURABLE = ['clothing', 'kids']

export default function CustomDesignRequestPage() {
  const { slug } = useParams()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { addDesignRequest } = useInbox()
  const [design, setDesign] = useState(null)
  const [mixWith, setMixWith] = useState([])
  const [notes, setNotes] = useState('')
  const [measurements, setMeasurements] = useState({})
  const [measureType, setMeasureType] = useState(null)
  const [error, setError] = useState('')
  const product = getProduct(slug)

  if (!product?.customizable) {
    return <MessagePage title="Product not found" text="This product cannot be customized." />
  }

  const isMix = searchParams.has('mix')
  const others = getByVendor(product.vendor.slug).filter((item) => item.slug !== slug)
  const productPath = generatePath(PATHS.product, { slug })

  const toggleMix = (itemSlug) => {
    setMixWith((current) =>
      current.includes(itemSlug) ? current.filter((item) => item !== itemSlug) : [...current, itemSlug],
    )
    setError('')
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    if (isMix && mixWith.length === 0) return setError('Choose at least one product to mix with.')
    if (!isMix && !design && !notes.trim()) {
      return setError('Upload your design or describe it in the notes.')
    }
    // TODO: upload the image and send the request to the vendor through the API.
    addDesignRequest({
      slug,
      type: isMix ? 'mix' : 'custom',
      designName: design?.name ?? null,
      mixWith,
      notes: notes.trim(),
      measurements,
    })
    navigate(PATHS.customDesigns, { replace: true, state: { submitted: true } })
  }

  return (
    <PageShell>
      <PageHeader title={isMix ? 'Mix Design Request' : 'Custom Design Request'} backTo={productPath} />
      <form onSubmit={handleSubmit} noValidate className="mx-auto max-w-150 space-y-7">
        <div className="flex items-center gap-4 rounded-xl border border-white/10 bg-card/70 p-3">
          <img src={product.image} alt="" className="size-16 shrink-0 rounded-sm object-cover" />
          <div>
            <p className="font-medium">{product.name}</p>
            <p className="text-sm text-white/60">To {product.vendor.name}</p>
          </div>
        </div>

        {isMix && (
          <fieldset>
            <legend className="mb-3 font-medium">Mix with</legend>
            <p className="-mt-2 mb-3 text-sm text-white/60">
              Choose the products whose details you would like to combine with this one.
            </p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {others.map((item) => (
                <label
                  key={item.slug}
                  className="relative cursor-pointer rounded-lg border border-white/15 bg-card p-1 transition-colors duration-200 has-checked:border-brand-light has-focus-visible:outline-2 has-focus-visible:outline-brand hover:border-brand-light"
                >
                  <input
                    type="checkbox"
                    checked={mixWith.includes(item.slug)}
                    onChange={() => toggleMix(item.slug)}
                    className="peer sr-only"
                  />
                  <img src={item.image} alt="" className="aspect-square w-full rounded-sm object-cover" />
                  <span className="block px-1.5 py-2 text-sm">{item.name}</span>
                  <span className="absolute top-2.5 right-2.5 hidden size-6 items-center justify-center rounded-full bg-brand peer-checked:flex">
                    <Check aria-hidden="true" className="size-4" />
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        )}

        <FileDrop
          label={isMix ? 'Add a reference image (optional)' : 'Upload your design'}
          value={design}
          onChange={(next) => {
            setDesign(next)
            setError('')
          }}
        />

        <div>
          <label htmlFor="vendor-notes" className="mb-2 block text-sm">
            Notes to Vendor
          </label>
          <textarea
            id="vendor-notes"
            rows={4}
            value={notes}
            onChange={(event) => {
              setNotes(event.target.value)
              setError('')
            }}
            placeholder="Any specific requirements or preferences..."
            className="w-full resize-y rounded-lg border border-white/30 bg-field px-4 py-3 outline-none placeholder:text-white/35 focus:border-brand-light"
          />
        </div>

        {MEASURABLE.includes(product.sizeKind) && (
          <div className="space-y-3">
            <MeasurementsMenu saved={measurements} onChoose={setMeasureType} />
            {Object.keys(measurements).length > 0 && (
              <p className="text-sm text-white/65">
                Saved:{' '}
                {Object.keys(measurements)
                  .map((type) => MEASUREMENTS[type].label)
                  .join(', ')}
              </p>
            )}
          </div>
        )}

        {error && (
          <p role="alert" className="text-sm text-danger">
            {error}
          </p>
        )}
        <SubmitButton>Submit</SubmitButton>
      </form>

      {measureType && (
        <MeasurementsModal
          open
          onClose={() => setMeasureType(null)}
          type={measureType}
          vendorName={product.vendor.name}
          initial={measurements[measureType]}
          onSave={(saved) => setMeasurements((current) => ({ ...current, [measureType]: saved }))}
        />
      )}
    </PageShell>
  )
}
