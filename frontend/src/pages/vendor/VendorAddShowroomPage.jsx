import { MapPin, Store } from 'lucide-react'
import { useState } from 'react'
import { generatePath, useNavigate } from 'react-router'
import SubmitButton from '../../components/ui/SubmitButton'
import TextField from '../../components/ui/TextField'
import DetailsHeader from '../../components/vendor-portal/DetailsHeader'
import { vendorCard } from '../../components/vendor-portal/styles'
import { defaultHours } from '../../components/vendor-signup/hours'
import ShowroomHours from '../../components/vendor-signup/ShowroomHours'
import CategoryPicker from '../../components/vendor-profile/CategoryPicker'
import PhotoUpload from '../../components/vendor-profile/PhotoUpload'
import { hoursError, SHOWROOM_VALIDATORS } from '../../components/vendor-profile/showroomForm'
import { useVendor } from '../../context/vendorContext'
import useForm from '../../hooks/useForm'
import { PATHS } from '../../routes/paths'

export default function VendorAddShowroomPage() {
  const navigate = useNavigate()
  const { addShowroom } = useVendor()
  const [logo, setLogo] = useState(null)
  const [hours, setHours] = useState(defaultHours)
  const [hourErrors, setHourErrors] = useState({})
  const [error, setError] = useState('')

  const { values, errors, setValue, handleSubmit, fieldProps } = useForm({
    initialValues: { name: '', categories: [], address: '' },
    validators: SHOWROOM_VALIDATORS,
    onSubmit: (next) => {
      const found = hoursError(hours)
      setHourErrors(found ?? {})
      if (found) return
      // TODO: send the showroom to the API for Cartora to review before shoppers see it.
      const id = addShowroom({ name: next.name.trim(), categories: next.categories, address: next.address.trim(), image: null, logo, hours })
      if (!id) return setError('This browser has no room left to save it. Try a smaller logo.')
      navigate(generatePath(PATHS.vendorShowroom, { id }), { replace: true })
    },
  })

  return (
    <div className="space-y-6">
      <DetailsHeader title="Add Showroom" backTo={PATHS.vendorProfile} />
      <PhotoUpload label="Business Logo" src={logo} fallback="+" onChange={setLogo} />
      <form onSubmit={handleSubmit} noValidate className={`${vendorCard} mx-auto max-w-3xl space-y-6 p-5 sm:p-8`}>
        <TextField label="Showroom Name" icon={Store} placeholder="Enter your showroom’s name" {...fieldProps('name')} />
        <CategoryPicker value={values.categories} onChange={(categories) => setValue('categories', categories)} error={errors.categories} />
        <TextField label="Address" icon={MapPin} autoComplete="street-address" placeholder="Enter the showroom’s location" {...fieldProps('address')} />
        <ShowroomHours hours={hours} onChange={(next) => { setHours(next); setHourErrors({}) }} errors={hourErrors} />
        {error && <p role="alert" className="text-sm text-danger">{error}</p>}
        <SubmitButton>Add Showroom</SubmitButton>
        <p className="text-center text-xs text-white/50">Saved in this browser only. Cartora will review new showrooms once vendors are connected.</p>
      </form>
    </div>
  )
}
