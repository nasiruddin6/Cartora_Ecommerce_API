import { HeartHandshake, MapPin, Palette, Ruler, Scissors, ShieldCheck, Store, Truck } from 'lucide-react'
import { Link } from 'react-router'
import { accountCard } from '../components/account/styles'
import PageIntro from '../components/layout/PageIntro'
import PageShell from '../components/layout/PageShell'
import { SITE } from '../config/site'
import { SHOWROOMS } from '../data/showrooms'
import { PATHS } from '../routes/paths'

const STEPS = [
  { icon: Store, title: 'Shop independent makers', text: 'Every product is listed by the vendor who makes or sells it, so you know whose work you are buying.' },
  { icon: Palette, title: 'Make it yours', text: 'Send a custom design request, or mix pieces from the same vendor. The vendor prices it, and you decide whether to order.' },
  { icon: Truck, title: 'Delivery or pickup', text: 'Have your order delivered, or collect it from the vendor’s showroom with a one-time code.' },
]

const VALUES = [
  { icon: Ruler, title: 'Fit comes first', text: 'Size charts and saved measurements help you order the right size the first time.' },
  { icon: ShieldCheck, title: 'Honest checkout', text: 'Prices are shown before you order, and a payment only counts once it is verified.' },
  { icon: HeartHandshake, title: 'Fair to makers', text: 'Vendors manage their own products, orders and returns, and talk to customers directly.' },
]

const button =
  'inline-flex h-11 items-center justify-center rounded-lg px-6 text-sm font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'

const sectionTitle = 'font-heading text-3xl font-semibold lg:text-4xl'

export default function AboutPage() {
  const showroom = SHOWROOMS[0]

  return (
    <PageShell>
      <PageIntro title={`About ${SITE.name}`} text="A marketplace for independent fashion makers, their showrooms and the people who wear their work." />

      <div className="mx-auto max-w-275 space-y-16 lg:space-y-20">
        <section aria-labelledby="story" className="grid items-center gap-8 lg:grid-cols-2 lg:gap-12">
          <img src={showroom.image} alt="Clothes on display in a vendor’s showroom" className="aspect-4/3 w-full rounded-2xl object-cover" />
          <div>
            <h2 id="story" className={sectionTitle}>Made by people, not warehouses</h2>
            <p className="mt-4 leading-relaxed text-white/70">
              {SITE.name} brings tailors, cobblers, jewelers and small labels into one place. You can browse their work,
              visit their showrooms, and ask for changes that a big store could never make for you.
            </p>
            <p className="mt-4 leading-relaxed text-white/70">
              Vendors keep control of their shop: they list their own products, set their prices, answer messages and
              handle custom requests themselves.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to={PATHS.vendors} className={`${button} bg-brand hover:bg-brand-hover`}>Browse Vendors</Link>
              <Link to={PATHS.showroom} className={`${button} gap-2 border border-brand-light/70 text-[#d9a8ff] hover:bg-white/5`}>
                <MapPin aria-hidden="true" className="size-4" />
                Find a Showroom
              </Link>
            </div>
          </div>
        </section>

        <section aria-labelledby="how">
          <h2 id="how" className={`${sectionTitle} text-center`}>How {SITE.name} works</h2>
          <ol className="mt-8 grid gap-5 md:grid-cols-3">
            {STEPS.map(({ icon: Icon, title, text }, index) => (
              <li key={title} className={`${accountCard} p-6`}>
                <span className="flex items-center gap-3">
                  <span className="inline-flex size-11 items-center justify-center rounded-full bg-linear-to-br from-brand-blue to-brand">
                    <Icon aria-hidden="true" className="size-5" />
                  </span>
                  <span className="text-sm text-white/50">Step {index + 1}</span>
                </span>
                <h3 className="mt-4 text-lg font-medium">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/65">{text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="values">
          <h2 id="values" className={`${sectionTitle} text-center`}>What we care about</h2>
          <ul className="mt-8 grid gap-5 md:grid-cols-3">
            {VALUES.map(({ icon: Icon, title, text }) => (
              <li key={title} className="rounded-xl border border-white/12 bg-white/4 p-6">
                <Icon aria-hidden="true" className="size-7 text-brand-light" />
                <h3 className="mt-4 text-lg font-medium">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/65">{text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="sell" className="relative overflow-hidden rounded-2xl bg-linear-to-br from-brand/80 to-accent/80 p-8 text-center sm:p-12">
          <Scissors aria-hidden="true" className="mx-auto size-10" />
          <h2 id="sell" className={`${sectionTitle} mt-4`}>Sell your work on {SITE.name}</h2>
          <p className="mx-auto mt-3 max-w-150 text-white/85">
            Open a shop, add your showroom and its hours, and start taking orders and custom requests. Every new vendor
            is reviewed before the shop goes live.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to={PATHS.register} className={`${button} bg-white text-brand hover:bg-white/90`}>Become a Vendor</Link>
            <Link to={PATHS.faqs} className={`${button} border border-white/70 hover:bg-white/10`}>Read the FAQs</Link>
          </div>
        </section>

        <p className="text-center text-sm text-white/60">
          Questions? Write to <a href={`mailto:${SITE.email}`} className="text-brand-light underline-offset-4 hover:underline">{SITE.email}</a> or
          open the support chat.
        </p>
      </div>
    </PageShell>
  )
}
