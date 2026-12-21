import { useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { Link } from 'react-router'
import PageIntro from '../components/layout/PageIntro'
import PageShell from '../components/layout/PageShell'
import { pillButton } from '../components/shop/styles'
import { WELCOME_COUPON } from '../data/checkout'
import { PATHS } from '../routes/paths'

const wideButton = `${pillButton} h-13 w-full max-w-122 rounded-xl text-base`

function TicketArt() {
  return (
    <svg viewBox="0 0 260 180" aria-hidden="true" className="w-56 -rotate-8 drop-shadow-[0_20px_40px_rgb(138_0_255/0.35)] sm:w-64">
      <defs>
        <linearGradient id="ticket" x1="0" x2="1">
          <stop offset="0" stopColor="#4ea3f5" />
          <stop offset="1" stopColor="#a100ff" />
        </linearGradient>
      </defs>
      <path
        d="M14 20h232a8 8 0 0 1 8 8v40a22 22 0 0 0 0 44v40a8 8 0 0 1-8 8H14a8 8 0 0 1-8-8v-40a22 22 0 0 0 0-44V28a8 8 0 0 1 8-8Z"
        fill="url(#ticket)"
      />
      <path d="M70 34v112" stroke="#1b0326" strokeWidth="8" strokeDasharray="16 14" strokeLinecap="round" />
      <circle cx="132" cy="68" r="17" fill="#b0009d" />
      <circle cx="196" cy="118" r="17" fill="#b0009d" />
      <path d="M200 50 128 136" stroke="#b0009d" strokeWidth="12" strokeLinecap="round" />
    </svg>
  )
}

export default function DiscountsPage() {
  const [claimed, setClaimed] = useState(false)
  const [copied, setCopied] = useState(false)

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(WELCOME_COUPON.code)
      setCopied(true)
    } catch {
      // Clipboard access can be blocked. The code stays visible to copy by hand.
    }
  }

  // TODO: claim the coupon for the signed-in shopper through the API.
  return (
    <PageShell>
      <PageIntro title="Discounts!" text="Claim your discount and use it at checkout." />
      <div className="flex flex-col items-center pb-8 text-center">
        <TicketArt />
        {claimed ? (
          <div aria-live="polite" className="mt-10 flex w-full flex-col items-center">
            <p className="text-white/75">
              {WELCOME_COUPON.percent}% off your order with this code:
            </p>
            <div className="gradient-outline mt-4 flex items-center gap-4 rounded-xl bg-[#1b0326]/70 py-3 pr-3 pl-6">
              <span className="font-mono text-2xl tracking-widest">{WELCOME_COUPON.code}</span>
              <button
                type="button"
                onClick={copyCode}
                aria-label={copied ? 'Code copied' : 'Copy code'}
                className="inline-flex size-11 cursor-pointer items-center justify-center rounded-lg bg-white/10 transition-colors duration-200 hover:bg-brand focus-visible:outline-2 focus-visible:outline-brand"
              >
                {copied ? <Check aria-hidden="true" className="size-5" /> : <Copy aria-hidden="true" className="size-5" />}
              </button>
            </div>
            <p className="mt-3 text-sm text-white/55">Enter it under “Apply Coupon” at checkout.</p>
            <Link to={PATHS.cart} className={`${wideButton} mt-8`}>
              Go to Cart
            </Link>
          </div>
        ) : (
          <button type="button" onClick={() => setClaimed(true)} className={`${wideButton} mt-12`}>
            Claim Discount
          </button>
        )}
      </div>
    </PageShell>
  )
}
