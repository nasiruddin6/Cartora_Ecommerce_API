/** Responsive card list: one column on phones, two on tablets, four on desktop. */
export default function CardGrid({ items, renderItem, emptyText }) {
  if (items.length === 0) {
    return (
      <p className="rounded-lg border border-white/15 bg-card px-6 py-14 text-center text-white/70">
        {emptyText}
      </p>
    )
  }

  return (
    <ul className="grid gap-4 min-[480px]:grid-cols-2 lg:grid-cols-4 lg:gap-6">
      {items.map((item) => (
        <li key={item.slug} className="grid">
          {renderItem(item)}
        </li>
      ))}
    </ul>
  )
}
