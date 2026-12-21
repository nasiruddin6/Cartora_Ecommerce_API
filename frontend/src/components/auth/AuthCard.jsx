import Logo from '../navbar/Logo'

const GLOWS = {
  center: 'auth-glow-center',
  bottom: 'auth-glow-bottom',
}

/** Page background and glowing card shared by every auth screen. */
export default function AuthCard({
  title,
  subtitle,
  showLogo = false,
  align = 'center',
  glow = 'bottom',
  children,
}) {
  const centered = align === 'center'

  return (
    <section
      className={`flex min-h-[calc(100dvh-105px)] items-start justify-center bg-auth px-4 py-10 sm:px-6 lg:min-h-[calc(100dvh-141px)] lg:py-20 ${GLOWS[glow]}`}
    >
      <div className="gradient-outline w-full max-w-185 rounded-[32px] bg-white/6 px-5 py-10 shadow-[0_0_18px_rgb(0_140_200/0.45)] sm:px-12 sm:py-14">
        {showLogo && <Logo className="mb-10 sm:mb-14" />}
        <div className={centered ? 'text-center' : ''}>
          <h1 className="font-heading text-[28px] leading-tight font-medium sm:text-[32px]">
            {title}
          </h1>
          <div
            className={`text-muted ${centered ? 'mt-4 text-base sm:text-xl sm:leading-8' : 'mt-2 text-base'}`}
          >
            {subtitle}
          </div>
        </div>
        <div className="mt-8">{children}</div>
      </div>
    </section>
  )
}
