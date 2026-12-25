import { Link } from 'react-router'

export default function VendorNotFound({ title, backTo }) {
  return (
    <div className="rounded-xl border border-white/10 bg-card/60 p-10 text-center">
      <h1 className="font-heading text-3xl font-semibold">{title}</h1>
      <p className="mt-2 text-white/60">It may have been removed, or the link is wrong.</p>
      <Link to={backTo} className="mt-6 inline-block rounded-full bg-brand px-7 py-2.5 font-medium transition-colors duration-200 hover:bg-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">
        Go Back
      </Link>
    </div>
  )
}
