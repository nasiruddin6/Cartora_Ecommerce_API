import { greyButton, pillButton } from '../shop/styles'
import Modal from './Modal'

/** Modal with Cancel and a confirm button. The confirm button submits a form when given `formId`. */
const CONFIRM_STYLES = {
  brand: `${pillButton} h-11 rounded-lg px-6 text-base`,
  danger:
    'inline-flex h-11 cursor-pointer items-center justify-center rounded-lg bg-danger px-6 font-medium transition-colors duration-200 hover:bg-[#d61f52] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-danger',
}

/** `tone="danger"` colors the confirm button for actions that remove something. */
export default function ConfirmModal({
  open,
  onClose,
  title,
  text,
  confirmLabel,
  onConfirm,
  formId,
  tone = 'brand',
  children,
}) {
  return (
    <Modal open={open} onClose={onClose} title={title}>
      {text && <p className="mt-4 text-center text-white/80">{text}</p>}
      {children}
      <div className="mt-8 flex justify-center gap-4">
        <button type="button" onClick={onClose} className={greyButton}>
          Cancel
        </button>
        <button
          type={formId ? 'submit' : 'button'}
          form={formId}
          onClick={formId ? undefined : onConfirm}
          className={CONFIRM_STYLES[tone]}
        >
          {confirmLabel}
        </button>
      </div>
    </Modal>
  )
}
