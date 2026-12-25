import { MapPin, Store } from 'lucide-react'
import { useState } from 'react'
import useForm from '../../hooks/useForm'
import Modal from '../ui/Modal'
import SubmitButton from '../ui/SubmitButton'
import TextField from '../ui/TextField'
import CategoryPicker from './CategoryPicker'
import { SHOWROOM_VALIDATORS } from './showroomForm'

function ShowroomInfoForm({ showroom, onSave, onClose }) {
  const [error, setError] = useState('')
  const { values, errors, setValue, handleSubmit, fieldProps } = useForm({
    initialValues: { name: showroom.name, categories: showroom.categories, address: showroom.address },
    validators: SHOWROOM_VALIDATORS,
    onSubmit: (next) => {
      if (onSave({ name: next.name.trim(), categories: next.categories, address: next.address.trim() })) onClose()
      else setError('This browser has no room left to save it.')
    },
  })

  return (
    <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5 overflow-y-auto px-1 text-left">
      <TextField label="Showroom Name" icon={Store} placeholder="Enter your showroom’s name" {...fieldProps('name')} />
      <CategoryPicker value={values.categories} onChange={(categories) => setValue('categories', categories)} error={errors.categories} />
      <TextField label="Address" icon={MapPin} autoComplete="street-address" placeholder="Enter the showroom’s location" {...fieldProps('address')} />
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
      <SubmitButton>Update</SubmitButton>
    </form>
  )
}

export default function ShowroomInfoModal({ open, onClose, showroom, onSave }) {
  return (
    <Modal open={open} onClose={onClose} title="Showroom’s Information" className="m-auto max-h-[92dvh] overflow-hidden">
      {open && <ShowroomInfoForm showroom={showroom} onSave={onSave} onClose={onClose} />}
    </Modal>
  )
}
