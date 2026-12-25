import { useState } from 'react'
import { Mail, Plus, X } from 'lucide-react'
import { generatePath, Navigate } from 'react-router'
import { accountCard } from '../../components/account/styles'
import EventNotFound from '../../components/events/EventNotFound'
import useEventFromUrl from '../../components/events/useEventFromUrl'
import PageHeader from '../../components/layout/PageHeader'
import PageShell from '../../components/layout/PageShell'
import SubmitButton from '../../components/ui/SubmitButton'
import TextField from '../../components/ui/TextField'
import TextLink from '../../components/ui/TextLink'
import { useEvents } from '../../context/eventsContext'
import { PATHS } from '../../routes/paths'
import { email as checkEmail } from '../../utils/validation'

const MAX_FIELDS = 10

export default function InviteFriendsPage() {
  const { event, isHost } = useEventFromUrl()
  const { addInvites } = useEvents()
  const [fields, setFields] = useState([{ key: 0, value: '', error: '' }])
  const [notice, setNotice] = useState('')

  if (!event) return <EventNotFound />
  if (!isHost) return <Navigate to={PATHS.events} replace />

  const invited = new Set(event.invites.map(({ email }) => email))

  const update = (key, value) =>
    setFields((current) => current.map((field) => (field.key === key ? { ...field, value, error: '' } : field)))

  const handleSubmit = (submit) => {
    submit.preventDefault()
    const seen = new Set()
    const checked = fields.map((field) => {
      const value = field.value.trim().toLowerCase()
      let error = checkEmail(value)
      if (!error && seen.has(value)) error = 'This email is already in the list.'
      else if (!error && invited.has(value)) error = 'This person is already invited.'
      seen.add(value)
      return { ...field, value, error }
    })
    setFields(checked)
    if (checked.some(({ error }) => error)) {
      document.querySelector('[aria-invalid="true"]')?.focus()
      return
    }
    // TODO: send the invitation emails through the events API.
    addInvites(event.id, checked.map(({ value }) => value))
    setFields([{ key: Date.now(), value: '', error: '' }])
    setNotice(`${checked.length} added to the guest list. Emails are not sent yet because invitations are not connected.`)
  }

  return (
    <PageShell>
      <PageHeader title="Invite Friends" backTo={PATHS.events} />
      <form onSubmit={handleSubmit} noValidate className={`${accountCard} mx-auto max-w-130 space-y-5 p-5 sm:p-7`}>
        <p className="text-white/70">
          Add the email of each person you are inviting to <span className="text-white">{event.title}</span>.
        </p>
        {fields.map((field, index) => (
          <div key={field.key} className="flex items-start gap-2">
            <div className="flex-1">
              <TextField
                label={`Email ${index + 1}`}
                icon={Mail}
                type="email"
                autoComplete="off"
                placeholder="name@example.com"
                value={field.value}
                onChange={(change) => update(field.key, change.target.value)}
                error={field.error}
              />
            </div>
            {fields.length > 1 && (
              <button
                type="button"
                onClick={() => setFields((current) => current.filter(({ key }) => key !== field.key))}
                aria-label={`Remove email ${index + 1}`}
                className="mt-10 inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full text-white/60 transition-colors duration-200 hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-brand sm:mt-12"
              >
                <X aria-hidden="true" className="size-5" />
              </button>
            )}
          </div>
        ))}
        {fields.length < MAX_FIELDS && (
          <button
            type="button"
            onClick={() => setFields((current) => [...current, { key: Date.now(), value: '', error: '' }])}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md text-sm text-brand-light transition-colors duration-200 hover:text-white focus-visible:outline-2 focus-visible:outline-brand"
          >
            <Plus aria-hidden="true" className="size-4" />
            Add Email
          </button>
        )}
        <SubmitButton>Send</SubmitButton>
        <p aria-live="polite" className="text-center text-sm text-white/75">
          {notice && (
            <>
              {notice} <TextLink to={generatePath(PATHS.eventInvites, { id: event.id })}>View guests</TextLink>
            </>
          )}
        </p>
      </form>
    </PageShell>
  )
}
