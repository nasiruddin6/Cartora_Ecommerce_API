import { useState } from 'react'

/**
 * Minimal form state with validation on submit.
 * `validators` maps a field name to `(value, values) => errorMessage`.
 */
export default function useForm({ initialValues, validators, onSubmit }) {
  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState({})

  const setValue = (name, value) => {
    setValues((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: '' }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    const nextErrors = {}
    for (const [name, validate] of Object.entries(validators)) {
      const message = validate(values[name], values)
      if (message) nextErrors[name] = message
    }
    setErrors(nextErrors)

    const [firstInvalid] = Object.keys(nextErrors)
    if (firstInvalid) {
      event.currentTarget.elements[firstInvalid]?.focus()
      return
    }
    onSubmit(values)
  }

  const fieldProps = (name) => ({
    name,
    value: values[name],
    error: errors[name],
    onChange: (event) => setValue(name, event.target.value),
  })

  return { values, errors, setValue, handleSubmit, fieldProps }
}
