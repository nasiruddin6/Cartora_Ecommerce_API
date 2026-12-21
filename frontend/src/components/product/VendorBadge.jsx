export default function VendorBadge({ vendor }) {
  return (
    <p className="flex items-center gap-2 text-sm text-white/70 uppercase">
      <span
        aria-hidden="true"
        className="flex size-5 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-brand-blue to-brand text-[10px] font-medium text-white"
      >
        {vendor.name[0]}
      </span>
      {vendor.name}
    </p>
  )
}
