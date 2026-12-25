/** A saved card: brand badge, masked number and expiry. */
export default function CardRow({ card }) {
  const expiry = `${String(card.expMonth).padStart(2, '0')}/${String(card.expYear).slice(-2)}`
  return (
    <span className="flex min-w-0 items-center gap-3">
      <span className="flex h-8 w-12 shrink-0 items-center justify-center rounded-md bg-linear-to-br from-brand-blue to-brand text-[10px] font-semibold uppercase">
        {card.brand ?? 'Card'}
      </span>
      <span className="min-w-0">
        <span className="block font-medium tracking-wider">•••• •••• •••• {card.last4}</span>
        <span className="block text-xs text-white/55">Expires {expiry}</span>
      </span>
    </span>
  )
}
