import { useNavigate } from 'react-router'
import AuthCard from '../../components/auth/AuthCard'
import OtpForm from '../../components/auth/OtpForm'
import SpamNote from '../../components/auth/SpamNote'
import { PATHS } from '../../routes/paths'
import { readSignup } from '../../utils/signup'

export default function VerifyEmailPage() {
  const navigate = useNavigate()
  const { email } = readSignup()

  return (
    <AuthCard
      title="Email Verification"
      subtitle={
        <p className="mx-auto max-w-115">
          We’ve sent an email with an activation code to {email ? <span className="break-all text-accent-light">{email}</span> : 'your email'}
        </p>
      }
    >
      {/* TODO: verify the code with the API once the backend is ready. */}
      <OtpForm onVerify={() => navigate(PATHS.verifyPhone)} />
      <SpamNote />
    </AuthCard>
  )
}
