import { useState } from 'react'
import { BadgeCheck, Camera, MapPin, Store, Ticket } from 'lucide-react'
import { Link, useNavigate } from 'react-router'
import AuthCard from '../../components/auth/AuthCard'
import FileDrop from '../../components/ui/FileDrop'
import FormField from '../../components/ui/FormField'
import Modal from '../../components/ui/Modal'
import SubmitButton from '../../components/ui/SubmitButton'
import TextField from '../../components/ui/TextField'
import CameraModal from '../../components/vendor-signup/CameraModal'
import { defaultHours, validateHours } from '../../components/vendor-signup/hours'
import ShowroomHours from '../../components/vendor-signup/ShowroomHours'
import { CATEGORIES } from '../../data/categories'
import { PATHS } from '../../routes/paths'
import { clearSignup, readSignup } from '../../utils/signup'

const PHOTO_RULES = [
  'Face the camera in good, even light.',
  'Show your whole face: no sunglasses, mask or hat.',
  'Use a plain background with nobody else in the picture.',
  'The photo must match the face on your NID.',
]

const REFERRAL_PATTERN = /^[A-Za-z0-9-]{4,20}$/

function validateProfile(form) {
  const errors = {}
  if (!form.nid) errors.nid = 'Upload a photo of your NID.'
  if (form.referral.trim() && !REFERRAL_PATTERN.test(form.referral.trim())) errors.referral = 'Use 4–20 letters, numbers or dashes.'
  if (!form.showroom.trim()) errors.showroom = 'Showroom name is required.'
  if (!form.category) errors.category = 'Choose a category.'
  if (!form.address.trim()) errors.address = 'Address is required.'
  return { ...errors, ...Object.fromEntries(Object.entries(validateHours(form.hours)).map(([key, value]) => [`hours.${key}`, value])) }
}

/** After verifying email and phone, a vendor adds showroom details and a selfie for admin review. */
export default function VendorApplicationPage() {
  const navigate = useNavigate()
  const [step, setStep] = useState('profile')
  const [form, setForm] = useState(() => ({
    nid: null,
    referral: readSignup().referral ?? '',
    showroom: '',
    category: '',
    address: '',
    hours: defaultHours(),
  }))
  const [errors, setErrors] = useState({})
  const [selfie, setSelfie] = useState(null)
  const [openModal, setOpenModal] = useState(null)

  const setValue = (name, value) => {
    setForm((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: '' }))
  }

  const hourErrors = Object.fromEntries(
    Object.entries(errors).filter(([key, value]) => key.startsWith('hours.') && value).map(([key, value]) => [key.slice(6), value]),
  )

  const next = (event) => {
    event.preventDefault()
    const nextErrors = validateProfile(form)
    setErrors(nextErrors)
    const [first] = Object.keys(nextErrors)
    if (first) {
      event.currentTarget.elements[first.startsWith('hours.') ? 'hours' : first]?.focus?.()
      return
    }
    setStep('photo')
    window.scrollTo({ top: 0 })
  }

  const field = (name) => ({
    name,
    value: form[name],
    error: errors[name],
    onChange: (event) => setValue(name, event.target.value),
  })

  if (step === 'photo') {
    return (
      <AuthCard title="Take a Picture of Yourself" subtitle="We compare it with your NID to confirm who you are.">
        <div className="text-center">
          {selfie ? (
            <img src={selfie} alt="Your selfie" className="mx-auto size-40 rounded-full object-cover ring-4 ring-brand/60" />
          ) : (
            <span className="mx-auto flex size-40 items-center justify-center rounded-full bg-white/8">
              <Camera aria-hidden="true" className="size-16 text-white/50" strokeWidth={1.5} />
            </span>
          )}
          <button
            type="button"
            onClick={() => setOpenModal('rules')}
            className="mt-6 cursor-pointer rounded-sm text-brand-light underline transition-colors duration-200 hover:text-white focus-visible:outline-2 focus-visible:outline-brand"
          >
            View Requirements
          </button>
        </div>
        <div className="mt-8 grid gap-4">
          <button
            type="button"
            onClick={() => setOpenModal('camera')}
            className="h-14 cursor-pointer rounded-2xl bg-brand text-lg font-medium transition-colors duration-200 hover:bg-brand-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand sm:h-16"
          >
            {selfie ? 'Retake Photo' : 'Open Camera'}
          </button>
          <button
            type="button"
            disabled={!selfie}
            // TODO: send the application, NID and selfie to the vendor API for admin review.
            onClick={() => setOpenModal('done')}
            className="h-14 cursor-pointer rounded-2xl bg-brand text-lg font-medium transition-colors duration-200 hover:bg-brand-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand disabled:cursor-not-allowed disabled:bg-white/40 disabled:text-white/80 sm:h-16"
          >
            Submit for Approval
          </button>
          <button
            type="button"
            onClick={() => setStep('profile')}
            className="mx-auto cursor-pointer rounded-sm text-sm text-white/60 transition-colors duration-200 hover:text-white focus-visible:outline-2 focus-visible:outline-brand"
          >
            Back to showroom details
          </button>
        </div>

        <CameraModal open={openModal === 'camera'} onClose={() => setOpenModal(null)} onCapture={setSelfie} />
        <Modal open={openModal === 'rules'} onClose={() => setOpenModal(null)} title="Photo Requirements">
          <ul className="mt-5 list-disc space-y-2 pl-5 text-white/80 marker:text-brand-light">
            {PHOTO_RULES.map((rule) => <li key={rule}>{rule}</li>)}
          </ul>
        </Modal>
        <Modal open={openModal === 'done'} onClose={() => setOpenModal(null)} title="Application Complete">
          <div className="mt-5 text-center">
            <BadgeCheck aria-hidden="true" className="mx-auto size-16 text-brand-light" strokeWidth={1.5} />
            <p className="mt-4 text-white/80">
              Your vendor application is complete, but it has not been sent yet: vendor sign up is not connected to
              the server.
            </p>
            <div className="mt-5 rounded-xl border border-accent px-5 py-4">
              <p className="font-medium text-accent-light">What happens next?</p>
              <p className="mt-1 text-sm text-white/70">
                Once it is connected, our admin team reviews each application and emails you within 1–2 business days.
                You can sign in after your account is approved.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                clearSignup()
                navigate(PATHS.home)
              }}
              className="mt-6 h-12 w-full cursor-pointer rounded-xl bg-brand font-medium transition-colors duration-200 hover:bg-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              OK
            </button>
          </div>
        </Modal>
      </AuthCard>
    )
  }

  return (
    <AuthCard showLogo align="left" title="Complete Your Profile" subtitle="Tell us about your showroom so our team can review your shop.">
      <form onSubmit={next} noValidate className="space-y-5">
        <div>
          <p className="mb-2.5 text-sm sm:text-base">Upload your NID</p>
          <FileDrop label="Photo of your NID (front side)" name="nid" previewAlt="Your NID" value={form.nid} onChange={(value) => setValue('nid', value)} error={errors.nid} />
        </div>
        <TextField label="Referral Code (optional)" icon={Ticket} placeholder="Enter your manager’s code" autoCapitalize="characters" {...field('referral')} />
        <TextField label="Showroom Name" icon={Store} placeholder="Type here" autoComplete="organization" {...field('showroom')} />
        <FormField label="Main Category" options={CATEGORIES.map(({ label }) => label)} placeholder="Select a category" {...field('category')} />
        <TextField label="Showroom Address" icon={MapPin} placeholder="House, road, area and city" autoComplete="street-address" {...field('address')} />
        <ShowroomHours
          hours={form.hours}
          onChange={(hours) => {
            setForm((current) => ({ ...current, hours }))
            setErrors((current) => Object.fromEntries(Object.entries(current).filter(([key]) => !key.startsWith('hours.'))))
          }}
          errors={hourErrors}
        />
        <SubmitButton className="mt-3">Next</SubmitButton>
        <p className="text-center text-sm text-muted">
          Not a vendor? <Link to={PATHS.register} className="rounded-sm text-brand-light hover:text-white focus-visible:outline-2 focus-visible:outline-brand">Sign up as a customer</Link>
        </p>
      </form>
    </AuthCard>
  )
}
