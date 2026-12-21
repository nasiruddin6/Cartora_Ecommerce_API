import { useState } from 'react'
import { findCoupon } from '../../data/checkout'
import { roundToCents } from '../../utils/pricing'
import { pillButton } from '../shop/styles'
import OrderLines from './OrderLines'
import OrderTotals from './OrderTotals'
import PromptModal from './PromptModal'

const MAX_TIP = 500

const textButton =
  'cursor-pointer rounded-sm text-sm font-medium text-brand-light transition-colors duration-200 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand'

export default function OrderSummary({
  formId,
  lines,
  totals,
  coupon,
  onCouponChange,
  tip,
  onTipChange,
  canTip,
}) {
  const [openPrompt, setOpenPrompt] = useState(null)
  const closePrompt = () => setOpenPrompt(null)

  const applyCoupon = (input) => {
    const found = findCoupon(input)
    if (!found) return 'This code is not valid.'
    onCouponChange(found)
  }

  const applyTip = (input) => {
    const amount = roundToCents(Number(input))
    if (!input.trim() || !(amount > 0)) return 'Enter an amount above $0.'
    if (amount > MAX_TIP) return `Enter an amount up to $${MAX_TIP}.`
    onTipChange(amount)
  }

  return (
    <section
      aria-labelledby="summary-title"
      className="gradient-outline self-start rounded-lg bg-[#1b0326]/60 p-6"
    >
      <h2 id="summary-title" className="mb-5 text-xl font-medium">
        Order Summary
      </h2>
      <OrderLines lines={lines} />
      <div className="mt-6">
        <OrderTotals totals={totals} />
      </div>

      <div className="mt-8 flex flex-col items-center gap-3">
        {coupon ? (
          <p className="text-sm text-white/75">
            {coupon.code} applied ({coupon.percent}% off){' '}
            <button type="button" onClick={() => onCouponChange(null)} className={textButton}>
              Remove
            </button>
          </p>
        ) : (
          <button type="button" onClick={() => setOpenPrompt('coupon')} className={textButton}>
            Apply Coupon
          </button>
        )}
        <button type="submit" form={formId} className={`${pillButton} mt-2 w-full max-w-63`}>
          Place Order
        </button>
        {canTip && (
          <button
            type="button"
            onClick={() => setOpenPrompt('tip')}
            className="h-11 w-full max-w-63 cursor-pointer rounded-full border border-brand text-sm font-medium text-brand-light transition-colors duration-200 hover:bg-brand hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            {tip > 0 ? 'Change tip' : 'Tip your driver'}
          </button>
        )}
        {canTip && tip > 0 && (
          <button type="button" onClick={() => onTipChange(0)} className={textButton}>
            Remove tip
          </button>
        )}
      </div>

      <PromptModal
        open={openPrompt === 'coupon'}
        onClose={closePrompt}
        title="Apply Coupon"
        label="Discount code"
        placeholder="Enter your discount code"
        autoComplete="off"
        autoCapitalize="characters"
        onSubmit={applyCoupon}
      />
      <PromptModal
        open={openPrompt === 'tip'}
        onClose={closePrompt}
        title="Tips"
        text="Support your driver with a tip."
        label="Amount in USD"
        placeholder="Enter Amount"
        inputMode="decimal"
        autoComplete="off"
        onSubmit={applyTip}
      />
    </section>
  )
}
