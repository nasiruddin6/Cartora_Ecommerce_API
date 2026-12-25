import { AtSign, Mail, MapPin, Phone, User } from 'lucide-react'
import { useNavigate } from 'react-router'
import AvatarPicker from '../../components/account/AvatarPicker'
import { accountCard } from '../../components/account/styles'
import PageHeader from '../../components/layout/PageHeader'
import PageShell from '../../components/layout/PageShell'
import SubmitButton from '../../components/ui/SubmitButton'
import TextField from '../../components/ui/TextField'
import { useAccount } from '../../context/accountContext'
import useForm from '../../hooks/useForm'
import { PATHS } from '../../routes/paths'
import { email, phone, required, username } from '../../utils/validation'

const optionalPhone = (value) => (value.trim() ? phone(value) : '')

const CONTACT_OPTIONS = [
  ['email', 'Email'],
  ['phone', 'Phone'],
]

export default function EditProfilePage() {
  const navigate = useNavigate()
  const { profile, updateProfile } = useAccount()

  const { values, setValue, handleSubmit, fieldProps } = useForm({
    initialValues: profile,
    validators: { name: required('Name'), username, email, phone: optionalPhone },
    // TODO: save the profile through the API. A changed email or phone must be verified again.
    onSubmit: (next) => {
      updateProfile({
        ...next,
        name: next.name.trim(),
        username: next.username.trim(),
        email: next.email.trim(),
        phone: next.phone.trim(),
        address: next.address.trim(),
      })
      navigate(PATHS.profile, { replace: true, state: { saved: true } })
    },
  })

  return (
    <PageShell>
      <PageHeader title="Edit Your Profile" backTo={PATHS.profile} />
      <form onSubmit={handleSubmit} noValidate className="mx-auto max-w-120">
        <AvatarPicker value={values.avatar} onChange={(avatar) => setValue('avatar', avatar)} />
        <div className={`${accountCard} mt-8 space-y-5 p-5 sm:p-7`}>
          <TextField label="Name" icon={User} autoComplete="name" placeholder="Enter your name" {...fieldProps('name')} />
          <TextField label="User Name" icon={AtSign} autoComplete="username" placeholder="Enter a user name" {...fieldProps('username')} />
          <TextField label="Email Address" icon={Mail} type="email" autoComplete="email" placeholder="Enter your email" {...fieldProps('email')} />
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
          <SubmitButton>Update</SubmitButton>
        </div>
      </form>
    </PageShell>
  )
}
