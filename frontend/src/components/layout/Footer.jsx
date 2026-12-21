import { Link } from 'react-router'
import { SITE } from '../../config/site'
import { PATHS } from '../../routes/paths'
import Logo from '../navbar/Logo'
import SocialIcon from './SocialIcon'

const CURRENT_YEAR = new Date().getFullYear()

const LEGAL_LINKS = [
  { label: 'Privacy Policy', to: PATHS.privacy },
  { label: 'Terms of Service', to: PATHS.terms },
  { label: 'Cookie Policy', to: PATHS.cookies },
]

const linkStyle =
  'cursor-pointer rounded-sm transition-colors duration-200 hover:text-brand-light focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand'

function FooterColumn({ title, children }) {
  return (
    <div>
      <h2 className="font-heading text-[28px] leading-tight font-medium lg:text-[32px]">{title}</h2>
      <ul className="mt-4 space-y-3">{children}</ul>
    </div>
  )
}

function FooterLink({ to, children }) {
  return (
    <li>
      <Link to={to} className={linkStyle}>
        {children}
      </Link>
    </li>
  )
}

export default function Footer({ onOpenSupport }) {
  return (
    <footer className="bg-footer px-4 pt-10 pb-8 text-white/85 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-330">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.7fr_1fr_1.2fr_auto] lg:gap-8">
          <div>
            <Logo />
            <p className="mt-6 max-w-80 text-white/70">
              Shop premium designs, or have your own made by expert tailors from around the world.
            </p>
          </div>

          <FooterColumn title="Quick Links">
            <FooterLink to={PATHS.topProducts}>Browse Product</FooterLink>
            <FooterLink to={PATHS.vendors}>Browse Vendors</FooterLink>
            <li>
              <button type="button" onClick={onOpenSupport} className={linkStyle}>
                Support
              </button>
            </li>
            <FooterLink to={PATHS.faqs}>FAQs</FooterLink>
          </FooterColumn>

          <FooterColumn title="Company Info">
            <FooterLink to={PATHS.about}>About {SITE.name}</FooterLink>
            <FooterLink to={PATHS.careers}>Careers</FooterLink>
            <FooterLink to={PATHS.discounts}>Discounts</FooterLink>
          </FooterColumn>

          <FooterColumn title="Get in Touch">
            <li>
              <a href={`mailto:${SITE.email}`} className={linkStyle}>
                {SITE.email}
              </a>
            </li>
            <li>
              <a href={`tel:${SITE.phone.replace(/[^\d+]/g, '')}`} className={linkStyle}>
                {SITE.phone}
              </a>
            </li>
            <li className="-ml-2 flex gap-1">
              {SITE.socials.map(({ name, href }) => (
                <a
                  key={name}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={name}
                  className={`${linkStyle} p-2`}
                >
                  <SocialIcon name={name} className="size-5" />
                </a>
              ))}
            </li>
          </FooterColumn>
        </div>

        <div className="mt-10 flex flex-col gap-4 border-t border-white/15 pt-8 text-sm sm:text-base lg:flex-row lg:items-center lg:justify-between">
          <p>
            © {CURRENT_YEAR} {SITE.name}. All rights reserved.
          </p>
          <ul className="flex flex-wrap gap-x-8 gap-y-3">
            {LEGAL_LINKS.map(({ label, to }) => (
              <FooterLink key={to} to={to}>
                {label}
              </FooterLink>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  )
}
