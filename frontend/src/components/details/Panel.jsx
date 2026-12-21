/** Outlined box used for each section of the product details. */
export default function Panel({ title, icon: Icon, titleClass = '', children }) {
  return (
    <section className="rounded-2xl border border-accent/70 bg-[#1b0326]/55 p-5">
      {title && (
        <h2 className={`mb-3 flex items-center gap-2 font-heading text-xl font-semibold lg:text-2xl ${titleClass}`}>
          {Icon && <Icon aria-hidden="true" className="size-5 text-brand-light" />}
          {title}
        </h2>
      )}
      {children}
    </section>
  )
}
