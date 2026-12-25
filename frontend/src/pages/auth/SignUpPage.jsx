import { Mail, Phone, Ticket, UserRound } from 'lucide-react'
import { useNavigate } from 'react-router'
import AuthCard from '../../components/auth/AuthCard'
import RoleSelector from '../../components/auth/RoleSelector'
import TextLink from '../../components/ui/TextLink'
import PasswordField from '../../components/ui/PasswordField'
import SubmitButton from '../../components/ui/SubmitButton'
import TextField from '../../components/ui/TextField'
import useForm from '../../hooks/useForm'
import { PATHS } from '../../routes/paths'
import { saveSignup } from '../../utils/signup'
import * as validate from '../../utils/validation'

export default function SignUpPage() {
  const navigate = useNavigate()
  const { values, errors, setValue, handleSubmit, fieldProps } = useForm({
    initialValues: {
      role: 'customer',
      fullName: '',
      username: '',
      phone: '',
      email: '',
      password: '',
      confirmPassword: '',
      referral: '',
      agreed: false,
    },
    validators: {
      fullName: validate.required('Name'),
      username: validate.username,
      phone: validate.phone,
      email: validate.email,
      password: validate.newPassword,
      confirmPassword: validate.confirmPassword,
      referral: (value) => (!value.trim() || /^[A-Za-z0-9-]{4,20}$/.test(value.trim()) ? '' : 'Use 4–20 letters, numbers or dashes.'),
      agreed: (value) => (value ? '' : 'Accept the terms to continue.'),
    },
    // TODO: call the registration API once the backend is ready.
    onSubmit: (form) => {
      saveSignup({ role: form.role, email: form.email.trim(), referral: form.role === 'vendor' ? form.referral.trim() : '' })
      navigate(PATHS.verifyEmail)
    },
  })

  return (
    <AuthCard
      showLogo
      align="left"
      title="Create an account"
      subtitle={
        <>
          Already have an account? <TextLink to={PATHS.login}>Sign In</TextLink>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate>
        <div className="space-y-4">
          <RoleSelector value={values.role} onChange={(role) => setValue('role', role)} />
          {values.role === 'vendor' && (
            <p role="note" className="rounded-2xl border border-amber-300/60 bg-amber-300/10 px-5 py-3 text-sm text-amber-200">
              <strong className="font-semibold">Note:</strong> Vendor accounts need admin approval. After you verify your
              email and phone, you will add your showroom details and a photo for review.
            </p>
          )}
          <TextField
            label="Name as on NID"
            icon={UserRound}
            placeholder="Enter Your Name"
            autoComplete="name"
            {...fieldProps('fullName')}
          />
          <TextField
            label="User name"
            icon={UserRound}
            placeholder="Enter a Unique User name"
            autoComplete="username"
            autoCapitalize="none"
            {...fieldProps('username')}
          />
          <TextField
            label="Phone Number"
            icon={Phone}
            type="tel"
            placeholder="Enter your phone number"
            autoComplete="tel"
            {...fieldProps('phone')}
          />
          <TextField
            label="Email Address"
            icon={Mail}
            type="email"
            placeholder="Enter Your Email"
            autoComplete="email"
            {...fieldProps('email')}
          />
          {values.role === 'vendor' && (
            <TextField
              label="Referral Code (optional)"
              icon={Ticket}
              placeholder="Enter your manager’s code"
              autoCapitalize="characters"
              {...fieldProps('referral')}
            />
          )}
          <PasswordField
            label="Create Password"
            autoComplete="new-password"
            {...fieldProps('password')}
          />
          <PasswordField
            label="Confirm Password"
            autoComplete="new-password"
            {...fieldProps('confirmPassword')}
          />
        </div>

        <div className="mt-7 text-center text-sm sm:text-base">
          <input
            id="agreed"
            name="agreed"
            type="checkbox"
            checked={values.agreed}
            onChange={(event) => setValue('agreed', event.target.checked)}
            aria-invalid={Boolean(errors.agreed)}
            aria-describedby={errors.agreed ? 'agreed-error' : undefined}
            className="mr-2 size-4 align-[-2px] accent-brand"
          />
          <label htmlFor="agreed">I agree to Cartora’s</label>{' '}
          <TextLink to={PATHS.terms} target="_blank" className="underline">
            Terms of Use
          </TextLink>{' '}
          and{' '}
          <TextLink to={PATHS.privacy} target="_blank" className="underline">
            Privacy Policy
          </TextLink>
          .
          {errors.agreed && (
            <p id="agreed-error" className="mt-2 text-sm text-danger">
              {errors.agreed}
            </p>
          )}
        </div>

        <SubmitButton className="mt-5">Sign Up</SubmitButton>
      </form>
      <p className="mt-5 text-center text-muted">
        Already have an account?{' '}
        <TextLink to={PATHS.login} tone="plain">
          Sign In
        </TextLink>
      </p>
    </AuthCard>
  )
}
