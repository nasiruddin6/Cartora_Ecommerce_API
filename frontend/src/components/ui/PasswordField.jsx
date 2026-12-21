import { useState } from 'react'
import { Eye, EyeOff, LockKeyhole } from 'lucide-react'
import TextField from './TextField'

export default function PasswordField(props) {
  const [visible, setVisible] = useState(false)
  const ToggleIcon = visible ? Eye : EyeOff

  return (
    <TextField
      icon={LockKeyhole}
      type={visible ? 'text' : 'password'}
      placeholder="* * * * * * * *"
      trailing={
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          className="-mr-2 inline-flex size-10 shrink-0 items-center justify-center rounded-full text-muted transition-colors duration-200 hover:text-white focus-visible:outline-2 focus-visible:outline-brand"
        >
          <ToggleIcon aria-hidden="true" className="size-5" strokeWidth={1.75} />
        </button>
      }
      {...props}
    />
  )
}
