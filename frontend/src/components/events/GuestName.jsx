import Avatar from '../account/Avatar'

/** A guest's avatar with their name, or their email until they share a name. */
export default function GuestName({ invite }) {
  return (
    <span className="flex min-w-0 items-center gap-3">
      <Avatar className="size-10" />
      <span className="min-w-0">
        <span className="block truncate font-medium">{invite.name || invite.email}</span>
        {invite.name && <span className="block truncate text-xs text-white/50">{invite.email}</span>}
      </span>
    </span>
  )
}
