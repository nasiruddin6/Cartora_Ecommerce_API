import BackButton from '../ui/BackButton'

/** Back button with a left-aligned page title. */
export default function PageHeader({ title, backTo, as: Heading = 'h1' }) {
  return (
    <div className="mb-8 flex items-center gap-3">
      <BackButton fallback={backTo} />
      <Heading className="font-heading text-2xl font-semibold lg:text-[28px]">{title}</Heading>
    </div>
  )
}
