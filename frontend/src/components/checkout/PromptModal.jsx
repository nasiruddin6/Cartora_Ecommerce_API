import { useState } from 'react'
import Modal from '../ui/Modal'
import FormField from '../ui/FormField'
import SubmitButton from '../ui/SubmitButton'

/**
 * Asks for one value. `onSubmit` returns an error message to keep the
 * dialog open, or nothing to close it.
 */
export default function PromptModal({ open, onClose, title, text, onSubmit, ...fieldProps }) {
  const [value, setValue] = useState('')
  const [error, setError] = useState('')

  const close = () => {
    setValue('')
    setError('')
    onClose()
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const message = onSubmit(value)
    if (message) setError(message)
    else close()
  }

  return (
    <Modal open={open} onClose={close} title={title}>
      {text && <p className="mt-3 text-center text-brand-light">{text}</p>}
      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-6">
        <FormField
          {...fieldProps}
          value={value}
          error={error}
          onChange={(event) => {
            setValue(event.target.value)
            setError('')
          }}
        />
        <SubmitButton>Submit</SubmitButton>
      </form>
    </Modal>
  )
}
