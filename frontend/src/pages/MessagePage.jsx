import { Link } from 'react-router'
import { PATHS } from '../routes/paths'

/** Simple centered message, used for upcoming pages and unknown URLs. */
export default function MessagePage({ title, text }) {
  return (
    <section className="page-glow flex min-h-[60dvh] flex-col items-center justify-center bg-auth px-4 py-20 text-center">
      <h1 className="font-heading text-4xl font-medium lg:text-5xl">{title}</h1>
      <p className="mt-4 text-white/70">{text}</p>
      <Link
        to={PATHS.home}
        className="mt-8 rounded-full bg-brand px-8 py-3 font-medium transition-colors duration-200 hover:bg-brand-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
      >
        Back to home
      </Link>
    </section>
  )
}
