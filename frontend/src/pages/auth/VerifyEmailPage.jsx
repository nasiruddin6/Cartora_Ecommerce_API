import { useNavigate } from 'react-router'
import AuthCard from '../../components/auth/AuthCard'
import OtpForm from '../../components/auth/OtpForm'
import SpamNote from '../../components/auth/SpamNote'
import { PATHS } from '../../routes/paths'

export default function VerifyEmailPage() {
  const navigate = useNavigate()

  return (
    <AuthCard
      title="Email Verification"
      subtitle={
        <p className="mx-auto max-w-115">
          We’ve sent an email with an activation code to your Email
        </p>
      }
    >
      {/* TODO: verify the code with the API once the backend is ready. */}
      <OtpForm onVerify={() => navigate(PATHS.verifyPhone)} />
      <SpamNote />
    </AuthCard>
  )
}
