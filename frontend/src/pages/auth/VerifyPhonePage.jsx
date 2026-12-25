import { useState } from 'react'
import { useNavigate } from 'react-router'
import AuthCard from '../../components/auth/AuthCard'
import OtpForm from '../../components/auth/OtpForm'
import { PATHS } from '../../routes/paths'
import { readSignup } from '../../utils/signup'

export default function VerifyPhonePage() {
  const navigate = useNavigate()
  const [status, setStatus] = useState('')

  return (
    <AuthCard
      title="Phone Number Verification"
      subtitle={
        <p className="mx-auto max-w-120">
          We’ve sent a message with an activation code to your phone number
        </p>
      }
    >
      {/* TODO: verify and resend the code with the API once the backend is ready. */}
      <OtpForm onVerify={() => navigate(readSignup().role === 'vendor' ? PATHS.vendorApply : PATHS.login)} />
      <div className="mt-10 text-center text-base text-muted sm:text-xl sm:leading-8">
        <p>Didn’t receive the code?</p>
        <button
          type="button"
          onClick={() => setStatus('Resend is not connected to the server yet.')}
          className="cursor-pointer rounded-sm text-danger transition-colors duration-200 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          Resend
        </button>
        <p role="status" className="mt-2 text-sm empty:hidden">
          {status}
        </p>
      </div>
    </AuthCard>
  )
}
