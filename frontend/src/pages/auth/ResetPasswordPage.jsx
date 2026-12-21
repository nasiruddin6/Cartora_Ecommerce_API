import { useNavigate } from 'react-router'
import AuthCard from '../../components/auth/AuthCard'
import PasswordField from '../../components/ui/PasswordField'
import SubmitButton from '../../components/ui/SubmitButton'
import useForm from '../../hooks/useForm'
import { PATHS } from '../../routes/paths'
import { confirmPassword, newPassword } from '../../utils/validation'

export default function ResetPasswordPage() {
  const navigate = useNavigate()
  const { handleSubmit, fieldProps } = useForm({
    initialValues: { password: '', confirmPassword: '' },
    validators: { password: newPassword, confirmPassword },
    // TODO: save the new password through the API once the backend is ready.
    onSubmit: () => navigate(PATHS.login),
  })

  return (
    <AuthCard
      title="Create new Password"
      subtitle="Password must be Min 8 characters, include letters & numbers."
    >
      <form onSubmit={handleSubmit} noValidate>
        <div className="space-y-4">
          <PasswordField
            label="Create Password"
            autoComplete="new-password"
            {...fieldProps('password')}
          />
          <PasswordField
            label="Confirm Password"
            autoComplete="new-password"
            {...fieldProps('confirmPassword')}
          />
        </div>
        <SubmitButton className="mt-10 sm:mt-14">Submit</SubmitButton>
      </form>
    </AuthCard>
  )
}
