import { Navigate, useLocation, useNavigate } from 'react-router'
import AuthCard from '../../components/auth/AuthCard'
import OtpForm from '../../components/auth/OtpForm'
import SpamNote from '../../components/auth/SpamNote'
import { PATHS } from '../../routes/paths'

export default function VerifyResetCodePage() {
  const navigate = useNavigate()
  const email = useLocation().state?.email

  // Opened directly, without entering an email first.
  if (!email) return <Navigate to={PATHS.forgotPassword} replace />

  return (
    <AuthCard
      title="Verify your email"
      subtitle={
        <p className="mx-auto max-w-135">
          We’ve sent an email with an activation code to your Email{' '}
          <span className="break-all text-accent-light">{email}</span>
        </p>
      }
    >
      {/* TODO: verify the code with the API once the backend is ready. */}
      <OtpForm onVerify={() => navigate(PATHS.resetPassword)} />
      <SpamNote />
    </AuthCard>
  )
}
