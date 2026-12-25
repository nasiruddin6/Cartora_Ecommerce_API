import { useState } from 'react'
import { accountCard } from '../../components/account/styles'
import PageHeader from '../../components/layout/PageHeader'
import PageShell from '../../components/layout/PageShell'
import PasswordField from '../../components/ui/PasswordField'
import SubmitButton from '../../components/ui/SubmitButton'
import useForm from '../../hooks/useForm'
import { useAccountArea } from '../../context/accountArea'
import { confirmPassword, newPassword } from '../../utils/validation'

const differentPassword = (value, values) =>
  newPassword(value) || (value === values.current ? 'Choose a password you have not used here.' : '')

export default function ChangePasswordPage() {
  const { paths } = useAccountArea()
  const [notice, setNotice] = useState('')
  const { handleSubmit, fieldProps } = useForm({
    initialValues: { current: '', password: '', confirmPassword: '' },
    validators: {
      current: (value) => (value ? '' : 'Enter your current password.'),
      password: differentPassword,
      confirmPassword,
    },
    // TODO: change the password through the API, which checks the current one.
    onSubmit: () => setNotice('Password changes are not connected yet, so your password is the same.'),
  })

  return (
    <PageShell>
      <PageHeader title="Change Password" backTo={paths.settings} />
      <form onSubmit={handleSubmit} noValidate className={`${accountCard} mx-auto max-w-120 space-y-5 p-5 sm:p-7`}>
        <PasswordField label="Current Password" autoComplete="current-password" {...fieldProps('current')} />
        <PasswordField label="New Password" autoComplete="new-password" {...fieldProps('password')} />
        <PasswordField label="Confirm New Password" autoComplete="new-password" {...fieldProps('confirmPassword')} />
        <p className="text-sm text-white/55">Use at least 8 characters, with letters and numbers.</p>
        <SubmitButton>Update Password</SubmitButton>
        {notice && <p role="status" className="text-center text-sm text-white/75">{notice}</p>}
      </form>
    </PageShell>
  )
}
