import BackButton from '../ui/BackButton'

/** Back button, title and the page's action buttons. */
export default function DetailsHeader({ title, subtitle, backTo, children }) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <BackButton fallback={backTo} />
        <div>
          <h1 className="font-heading text-2xl font-semibold lg:text-3xl">{title}</h1>
          {subtitle && <p className="text-sm text-white/60">{subtitle}</p>}
        </div>
      </div>
      {children && <div className="flex flex-wrap items-center gap-3">{children}</div>}
    </div>
  )
}
