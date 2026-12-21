import { useId, useState } from 'react'
import OtpInput from '../ui/OtpInput'
import SubmitButton from '../ui/SubmitButton'

// The design shows 5 boxes. Must match the code length the backend sends.
const OTP_LENGTH = 5

export default function OtpForm({ onVerify }) {
  const [digits, setDigits] = useState(() => Array(OTP_LENGTH).fill(''))
  const [error, setError] = useState('')
  const errorId = useId()

  const handleChange = (nextDigits) => {
    setDigits(nextDigits)
    setError('')
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    if (digits.some((digit) => !digit)) {
      setError(`Enter the ${OTP_LENGTH}-digit code.`)
      return
    }
    onVerify(digits.join(''))
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <OtpInput digits={digits} onChange={handleChange} error={error} errorId={errorId} />
      {error && (
        <p id={errorId} role="alert" className="mt-3 text-center text-sm text-danger">
          {error}
        </p>
      )}
      <SubmitButton className="mt-10">Verify OTP</SubmitButton>
    </form>
  )
}
