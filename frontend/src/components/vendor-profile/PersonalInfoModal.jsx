import { BriefcaseBusiness, MapPin, Phone, User } from 'lucide-react'
import { useState } from 'react'
import { BIO_MAX } from '../../data/vendorAccount'
import useForm from '../../hooks/useForm'
import { email, phone, required } from '../../utils/validation'
import Modal from '../ui/Modal'
import SubmitButton from '../ui/SubmitButton'
import TextField from '../ui/TextField'

const CONTACT_OPTIONS = [
  ['email', 'Email'],
  ['phone', 'Phone'],
]

const VALIDATORS = {
  name: required('Name'),
  workEmail: (value) => (value.trim() ? email(value) : ''),
  phone,
  address: required('Address'),
  bio: (value) => (value.trim().length > BIO_MAX ? `Use up to ${BIO_MAX} characters.` : ''),
}

function PersonalInfoForm({ profile, onSave, onClose }) {
  const [error, setError] = useState('')
  const { values, errors, setValue, handleSubmit, fieldProps } = useForm({
    initialValues: profile,
    validators: VALIDATORS,
    // TODO: save through the API. A changed phone number must be verified again.
    onSubmit: (next) => {
      const saved = onSave({
        name: next.name.trim(),
        workEmail: next.workEmail.trim(),
        phone: next.phone.trim(),
        address: next.address.trim(),
        contactBy: next.contactBy,
        bio: next.bio.trim(),
      })
      if (saved) onClose()
      else setError('This browser has no room left to save it.')
    },
  })

  return (
    <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5 overflow-y-auto px-1 text-left">
      <TextField label="Name" icon={User} autoComplete="name" placeholder="Enter your name" {...fieldProps('name')} />
      <div>
        <p className="mb-2.5 text-sm sm:text-base">Sign in email</p>
        <p className="rounded-xl bg-field px-4 py-3 text-sm text-white/60">{profile.email}</p>
        <p className="mt-1.5 text-xs text-white/50">Changing the sign in email needs a new verification, which comes with sign in.</p>
      </div>
      <TextField label="Professional Email (optional)" icon={BriefcaseBusiness} type="email" autoComplete="email" placeholder="Email customers see" {...fieldProps('workEmail')} />
      <TextField label="Phone Number" icon={Phone} type="tel" autoComplete="tel" placeholder="Enter your phone number" {...fieldProps('phone')} />
      <TextField label="Address" icon={MapPin} autoComplete="street-address" placeholder="Enter your location" {...fieldProps('address')} />
      <fieldset>
        <legend className="mb-2.5 text-sm sm:text-base">Communication Preference</legend>
        <div className="flex gap-6">
          {CONTACT_OPTIONS.map(([value, label]) => (
            <label key={value} className="flex cursor-pointer items-center gap-2 text-sm">
              <input
                type="radio"
                name="contactBy"
                value={value}
                checked={values.contactBy === value}
                onChange={() => setValue('contactBy', value)}
                className="size-4 cursor-pointer accent-brand"
              />
              {label}
            </label>
          ))}
        </div>
      </fieldset>
      <div>
        <label htmlFor="vendor-bio" className="mb-2.5 block text-sm sm:text-base">Bio</label>
        <textarea
          id="vendor-bio"
          name="bio"
          rows={4}
          value={values.bio}
          onChange={(event) => setValue('bio', event.target.value)}
          aria-invalid={Boolean(errors.bio)}
          aria-describedby="bio-count"
          placeholder="Write something about you and your work"
          className={`w-full resize-y rounded-xl border bg-field px-4 py-3 text-sm outline-none focus:border-brand ${errors.bio ? 'border-danger' : 'border-transparent'}`}
        />
        <div className="mt-1 flex justify-between gap-3 text-sm">
          <span className="text-danger">{errors.bio}</span>
          <span id="bio-count" className="shrink-0 text-white/50">{values.bio.trim().length}/{BIO_MAX}</span>
        </div>
      </div>
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
      <SubmitButton>Update</SubmitButton>
    </form>
  )
}

export default function PersonalInfoModal({ open, onClose, profile, onSave }) {
  return (
    <Modal open={open} onClose={onClose} title="Personal Information" className="m-auto max-h-[92dvh] overflow-hidden">
      {open && <PersonalInfoForm profile={profile} onSave={onSave} onClose={onClose} />}
    </Modal>
  )
}
