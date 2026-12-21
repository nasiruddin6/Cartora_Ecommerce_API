/** Stock label that warns when only a few units are left. */
export default function StockBadge({ stock }) {
  const style = stock > 0 ? 'bg-brand-blue/20 text-[#a9b8ff]' : 'bg-danger/20 text-[#ff7d9d]'
  let label = 'In Stock'
  if (stock === 0) label = 'Out of Stock'
  else if (stock <= 3) label = `Only ${stock} left`

  return <span className={`inline-block rounded-sm px-3 py-1 text-sm ${style}`}>{label}</span>
}
