export default function StatusBadge({ status }) {
  return <span className={`inline-block rounded-sm px-3 py-1 text-xs whitespace-nowrap ${status.style}`}>{status.label}</span>
}
