/** A titled card of label and value rows. */
export default function DetailCard({ title, rows }) {
  return (
    <section className="rounded-xl border border-white/40 bg-linear-to-b from-[#2a0a45]/70 to-[#1b0326]/70 p-5">
      <h2 className="text-lg font-medium">{title}</h2>
      <dl className="mt-3 divide-y divide-white/15">
        {rows.filter(Boolean).map(([label, value]) => (
          <div key={label} className="flex items-start justify-between gap-4 py-2.5 text-sm">
            <dt className="shrink-0 text-white/65">{label}</dt>
            <dd className="text-right font-medium wrap-anywhere">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
