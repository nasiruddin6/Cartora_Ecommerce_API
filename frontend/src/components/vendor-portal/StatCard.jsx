/** A big number with its icon and label, in a stat grid (`<ul>`). */
export default function StatCard({ icon: Icon, value, label, tone }) {
  return (
    <li className="flex flex-col justify-between gap-4 rounded-xl border-l-4 border-brand bg-linear-to-br from-white/8 to-brand/15 p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <span className={`inline-flex size-10 shrink-0 items-center justify-center rounded-lg sm:size-11 ${tone}`}>
          <Icon aria-hidden="true" className="size-6" />
        </span>
        <span className="text-xl font-semibold min-[380px]:text-2xl sm:text-3xl lg:text-[34px]">{value}</span>
      </div>
      <span className="text-sm text-brand-light">{label}</span>
    </li>
  )
}
