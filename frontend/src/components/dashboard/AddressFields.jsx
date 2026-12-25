import { MapPin } from 'lucide-react'
import { COUNTRIES } from '../../data/regions'
import FormField from '../ui/FormField'

/**
 * Name, location, country, state, zip and optional contact fields for a useForm form.
 * Field names start with `prefix`, for example `pickupName`.
 */
export default function AddressFields({ prefix, values, setValue, fieldProps, withContact = true, nameLabel = 'Name' }) {
  const name = (field) => `${prefix}${field}`

  return (
    <div className="space-y-5">
      <FormField label={nameLabel} autoComplete="name" {...fieldProps(name('Name'))} />
      <FormField label="Location" icon={MapPin} placeholder="House, road and area" autoComplete="street-address" {...fieldProps(name('Location'))} />
      <div className="grid gap-5 sm:grid-cols-3 sm:gap-4">
        <FormField
          label="Country / Region"
          options={Object.keys(COUNTRIES)}
          placeholder="Select country"
          {...fieldProps(name('Country'))}
          onChange={(event) => {
            setValue(name('Country'), event.target.value)
            setValue(name('State'), '')
          }}
        />
        <FormField
          label="State"
          options={COUNTRIES[values[name('Country')]]?.states ?? []}
          placeholder="Select state"
          disabled={!values[name('Country')]}
          {...fieldProps(name('State'))}
        />
        <FormField label="Zip Code" inputMode="numeric" {...fieldProps(name('Zip'))} />
      </div>
      {withContact && (
        <div className="grid gap-5 sm:grid-cols-2 sm:gap-4">
          <FormField label="Email" type="email" autoComplete="email" {...fieldProps(name('Email'))} />
          <FormField label="Phone" type="tel" autoComplete="tel" {...fieldProps(name('Phone'))} />
        </div>
      )}
    </div>
  )
}
