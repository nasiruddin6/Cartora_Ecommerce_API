import { formatPrice, roundToCents } from '../../utils/pricing'

/** Delivery charge, optional tip and total, with the submit and tip buttons. */
export default function FeeSummary({ formId, charge, tip, onTip, onRemoveTip, submitLabel, note }) {
  return (
    <section aria-labelledby="fee-title" className="gradient-outline self-start rounded-lg bg-[#1b0326]/60 p-6">
      <h2 id="fee-title" className="mb-4 text-lg font-medium">Order Summary</h2>
      <dl className="space-y-2 text-sm">
        <div className="flex justify-between"><dt className="text-white/70">Delivery Charge</dt><dd>{formatPrice(charge)}</dd></div>
        <div className="flex justify-between"><dt className="text-white/70">Tip</dt><dd>{formatPrice(tip)}</dd></div>
        <div className="flex justify-between border-t border-white/15 pt-3 font-semibold"><dt>Total</dt><dd className="text-brand-light">{formatPrice(roundToCents(charge + tip))}</dd></div>
      </dl>
      <button type="submit" form={formId} className="mt-6 h-11 w-full cursor-pointer rounded-full bg-brand text-sm font-medium transition-colors duration-200 hover:bg-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">
        {submitLabel}
      </button>
      <button type="button" onClick={onTip} className="mt-3 h-11 w-full cursor-pointer rounded-full border border-brand text-sm font-medium text-brand-light transition-colors duration-200 hover:bg-brand hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">
        {tip > 0 ? 'Change tip' : 'Tip your driver'}
      </button>
      {tip > 0 && (
        <button type="button" onClick={onRemoveTip} className="mt-2 w-full cursor-pointer rounded-sm text-sm text-brand-light hover:text-white focus-visible:outline-2 focus-visible:outline-brand">
          Remove tip
        </button>
      )}
      {note && <p className="mt-4 text-center text-xs text-white/50">{note}</p>}
    </section>
  )
}
