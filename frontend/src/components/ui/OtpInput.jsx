import { useRef } from 'react'

/** One box per digit. `digits` is an array of single-character strings. */
export default function OtpInput({ digits, onChange, error, errorId }) {
  const inputs = useRef([])

  const focusBox = (index) => {
    inputs.current[Math.max(0, Math.min(index, digits.length - 1))]?.focus()
  }

  const fillFrom = (index, text) => {
    const next = [...digits]
    const incoming = text.slice(0, digits.length - index)
    for (const [offset, digit] of [...incoming].entries()) next[index + offset] = digit
    onChange(next)
    focusBox(index + incoming.length)
  }

  const handleChange = (index, rawValue) => {
    let text = rawValue.replace(/\D/g, '')
    // Typing into a filled box yields both digits: keep only the new one.
    if (digits[index] && text.length === 2) text = text.replace(digits[index], '')

    if (text) fillFrom(index, text)
    else if (!rawValue) onChange(digits.with(index, ''))
  }

  const handleKeyDown = (index, event) => {
    if (event.key === 'Backspace' && !digits[index] && index > 0) {
      event.preventDefault()
      onChange(digits.with(index - 1, ''))
      focusBox(index - 1)
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault()
      focusBox(index - 1)
    } else if (event.key === 'ArrowRight') {
      event.preventDefault()
      focusBox(index + 1)
    }
  }

  const handlePaste = (event) => {
    event.preventDefault()
    const text = event.clipboardData.getData('text').replace(/\D/g, '')
    if (text) fillFrom(0, text)
  }

  return (
    <div role="group" aria-label="Verification code" className="flex justify-between gap-2 sm:gap-6">
      {digits.map((digit, index) => (
        <input
          key={index}
          ref={(node) => {
            inputs.current[index] = node
          }}
          value={digit}
          onChange={(event) => handleChange(index, event.target.value)}
          onKeyDown={(event) => handleKeyDown(index, event)}
          onPaste={handlePaste}
          onFocus={(event) => event.target.select()}
          type="text"
          inputMode="numeric"
          autoComplete={index === 0 ? 'one-time-code' : 'off'}
          aria-label={`Digit ${index + 1} of ${digits.length}`}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className={`h-16 w-full min-w-0 rounded-2xl border bg-transparent text-center font-heading text-2xl text-white outline-none transition-colors duration-200 focus:border-brand-light sm:h-29 sm:text-3xl ${
            error ? 'border-danger' : 'border-accent'
          }`}
        />
      ))}
    </div>
  )
}
