import BackButton from '../ui/BackButton'

/** Centered page title. `backTo` adds a back button beside it. */
export default function PageIntro({ title, text, backTo }) {
  return (
    <div className="relative pt-6 pb-8 text-center lg:pt-12 lg:pb-10">
      {backTo && (
        <div className="mb-4 text-left lg:absolute lg:top-13 lg:left-0 lg:mb-0">
          <BackButton fallback={backTo} />
        </div>
      )}
      <div className="mx-auto max-w-250">
        <h1 className="font-heading text-4xl leading-tight font-semibold lg:text-[42px]">
          {title}
        </h1>
        <p className="mt-4 text-white/60">{text}</p>
      </div>
    </div>
  )
}
