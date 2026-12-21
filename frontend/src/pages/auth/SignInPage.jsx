import { useState } from 'react'
import { UserRound } from 'lucide-react'
import AuthCard from '../../components/auth/AuthCard'
import TextLink from '../../components/auth/TextLink'
import PasswordField from '../../components/ui/PasswordField'
import SubmitButton from '../../components/ui/SubmitButton'
import TextField from '../../components/ui/TextField'
import useForm from '../../hooks/useForm'
import { PATHS } from '../../routes/paths'
import { required } from '../../utils/validation'

export default function SignInPage() {
  const [status, setStatus] = useState('')
  const { handleSubmit, fieldProps } = useForm({
    initialValues: { identifier: '', password: '' },
    validators: {
      identifier: required('Email address or user name'),
      password: required('Password'),
    },
    // TODO: call the login API once the backend is ready.
    onSubmit: () => setStatus('Sign in is not connected to the server yet.'),
  })

  return (
    <AuthCard
      showLogo
      align="left"
      glow="center"
      title="Welcome back to Cartora"
      subtitle="You’ve been missed!"
    >
      <form onSubmit={handleSubmit} noValidate>
        <div className="space-y-4">
          <TextField
            label="Email Address or user name"
            icon={UserRound}
            placeholder="Enter Your email or user name"
            autoComplete="username"
            autoCapitalize="none"
            {...fieldProps('identifier')}
          />
          <PasswordField
            label="Password"
            autoComplete="current-password"
            {...fieldProps('password')}
          />
        </div>
        <div className="mt-6 text-right">
          <TextLink to={PATHS.forgotPassword}>Forgot Password?</TextLink>
        </div>
        <SubmitButton className="mt-10 sm:mt-14">Sign In</SubmitButton>
        <p role="status" className="mt-4 text-center text-sm text-muted empty:hidden">
          {status}
        </p>
      </form>
      <p className="mt-5 text-center text-muted">
        New here?{' '}
        <TextLink to={PATHS.register} tone="plain">
          Create an account.
        </TextLink>
      </p>
    </AuthCard>
  )
}
