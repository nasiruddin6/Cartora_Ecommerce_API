import { greyButton, pillButton } from '../shop/styles'
import Modal from './Modal'

/** Modal with Cancel and a confirm button. The confirm button submits a form when given `formId`. */
export default function ConfirmModal({ open, onClose, title, text, confirmLabel, onConfirm, formId, children }) {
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
          className={`${pillButton} h-11 rounded-lg px-6 text-base`}
        >
          {confirmLabel}
        </button>
      </div>
    </Modal>
  )
}
