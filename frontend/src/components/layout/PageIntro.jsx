export default function PageIntro({ title, text }) {
  return (
    <div className="mx-auto max-w-250 pt-6 pb-8 text-center lg:pt-12 lg:pb-10">
      <h1 className="font-heading text-4xl leading-tight font-semibold lg:text-[42px]">{title}</h1>
      <p className="mt-4 text-white/60">{text}</p>
    </div>
  )
}
