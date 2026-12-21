/** One value in an ItemList row, with a visible label on small screens only. */
export default function ItemCell({ label, children }) {
  return (
    <div className="flex items-center justify-between gap-4 lg:block">
      <span className="text-sm text-white/60 lg:sr-only">{label}</span>
      {children}
    </div>
  )
}
