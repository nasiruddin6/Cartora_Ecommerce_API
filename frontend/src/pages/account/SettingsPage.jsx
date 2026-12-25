import { useState } from 'react'
import { ChevronRight, Cookie, CreditCard, FileText, KeyRound, RotateCcw, ShieldCheck, Trash2 } from 'lucide-react'
import { Link } from 'react-router'
import PageHeader from '../../components/layout/PageHeader'
import PageShell from '../../components/layout/PageShell'
import ConfirmModal from '../../components/ui/ConfirmModal'
import { useAccountArea } from '../../context/accountArea'

const rowStyle =
  'flex w-full items-center gap-3 rounded-lg px-4 py-3.5 text-sm transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'

const LINKS = [
  { label: 'Change Password', key: 'changePassword', icon: KeyRound },
  { label: 'Payment Methods', key: 'paymentMethods', icon: CreditCard },
  { label: 'Terms & Conditions', key: 'terms', icon: FileText },
  { label: 'Return Policy', key: 'returnPolicy', icon: RotateCcw },
  { label: 'Privacy Policy', key: 'privacy', icon: ShieldCheck },
  { label: 'Cookie Policy', key: 'cookies', icon: Cookie },
]

export default function SettingsPage() {
  const { paths } = useAccountArea()
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [notice, setNotice] = useState('')

  return (
    <PageShell>
      <PageHeader title="Settings" backTo={paths.profile} />
      <div className="mx-auto max-w-120 space-y-3">
        {LINKS.map(({ label, key, icon: Icon }) => (
          <Link key={key} to={paths[key]} className={`${rowStyle} bg-white/6 hover:bg-linear-to-r hover:from-brand-blue/60 hover:to-brand`}>
            <Icon aria-hidden="true" className="size-4 text-brand-light" />
            <span className="flex-1">{label}</span>
            <ChevronRight aria-hidden="true" className="size-4 text-white/50" />
          </Link>
        ))}
        <button
          type="button"
          onClick={() => setDeleteOpen(true)}
          className={`${rowStyle} cursor-pointer bg-danger/15 text-[#ff7d9d] hover:bg-danger/30`}
        >
          <Trash2 aria-hidden="true" className="size-4" />
          Delete Account
        </button>
        {notice && (
          <p role="status" className="rounded-lg border border-white/15 bg-white/5 px-4 py-3 text-sm text-white/75">
            {notice}
          </p>
        )}
      </div>

      {/* TODO: delete the account through the API, after asking for the password again. */}
      <ConfirmModal
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        title="Delete Account"
        text="Are you sure you want to delete your account? This cannot be undone."
        confirmLabel="Delete"
        tone="danger"
        onConfirm={() => {
          setDeleteOpen(false)
          setNotice('Account deletion is not connected yet, so nothing was deleted.')
        }}
      />
    </PageShell>
  )
}
