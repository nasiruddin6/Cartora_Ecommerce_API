import { useNavigate } from 'react-router'
import { PATHS } from '../../routes/paths'
import ConfirmModal from '../ui/ConfirmModal'

export default function LogoutModal({ open, onClose }) {
  const navigate = useNavigate()

  // TODO: end the session through the API and clear the saved tokens.
  return (
    <ConfirmModal
      open={open}
      onClose={onClose}
      title="Log Out"
      text="Are you sure you want to log out of your account?"
      confirmLabel="Log Out"
      tone="danger"
      onConfirm={() => navigate(PATHS.login)}
    />
  )
}
