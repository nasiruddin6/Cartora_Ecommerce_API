import { Mail } from 'lucide-react'
import { useNavigate } from 'react-router'
import AuthCard from '../../components/auth/AuthCard'
import SubmitButton from '../../components/ui/SubmitButton'
import TextField from '../../components/ui/TextField'
import useForm from '../../hooks/useForm'
import { PATHS } from '../../routes/paths'
import { email } from '../../utils/validation'

export default function ForgotPasswordPage() {
  const navigate = useNavigate()
  const { handleSubmit, fieldProps } = useForm({
    initialValues: { email: '' },
    validators: { email },
    // TODO: request the reset code from the API once the backend is ready.
    onSubmit: (values) =>
      navigate(PATHS.verifyResetCode, { state: { email: values.email.trim() } }),
  })

  return (
    <AuthCard
      title="Forgot Password?"
      subtitle={
        <>
          <p>Forgot your password?</p>
          <p>Enter your email to receive a secure reset link.</p>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate>
        <TextField
          label="Email Address"
          icon={Mail}
          type="email"
          placeholder="Enter Your Gmail"
          autoComplete="email"
          {...fieldProps('email')}
        />
        <SubmitButton className="mt-10">Continue</SubmitButton>
      </form>
    </AuthCard>
  )
}
