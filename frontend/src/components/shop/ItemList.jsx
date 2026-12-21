/**
 * Bordered list with column headings on desktop. Rows stack on small screens,
 * where each cell shows its own label instead.
 */
export default function ItemList({ columns, gridClass, children, footer }) {
  return (
    <div className="rounded-lg border border-white/70 bg-[#1b0326]/50">
      <div
        aria-hidden="true"
        className={`hidden border-b border-white/70 px-6 py-3.5 text-sm text-white/70 uppercase lg:grid lg:items-center lg:gap-4 ${gridClass}`}
      >
        {columns.map((column) => (
          <span key={column}>{column}</span>
        ))}
      </div>
      <ul className="divide-y divide-white/50 px-4 sm:px-6">{children}</ul>
      {footer && <div className="border-t border-white/70 px-4 py-5 sm:px-6">{footer}</div>}
    </div>
  )
}
