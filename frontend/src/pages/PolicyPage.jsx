import { accountCard } from '../components/account/styles'
import PageHeader from '../components/layout/PageHeader'
import PageShell from '../components/layout/PageShell'
import { POLICIES } from '../data/policies'
import { useAccountArea } from '../context/accountArea'

export default function PolicyPage({ policy }) {
  const { title, intro, sections } = POLICIES[policy]
  const { paths } = useAccountArea()

  return (
    <PageShell>
      <PageHeader title={title} backTo={paths.settings} />
      <article className={`${accountCard} mx-auto max-w-200 p-6 text-sm leading-relaxed text-white/70 sm:p-8`}>
        <p className="mb-6 rounded-lg border border-amber-400/40 bg-amber-400/10 px-4 py-3 text-amber-200">
          Draft: this text has not been reviewed yet and may change before launch.
        </p>
        <p>{intro}</p>
        {sections.map(([heading, paragraphs], index) => (
          <section key={heading} className="mt-6">
            <h2 className="mb-2 font-medium text-white">
              {index + 1}. {heading}
            </h2>
            {paragraphs.map((text) => (
              <p key={text} className="mt-2">{text}</p>
            ))}
          </section>
        ))}
      </article>
    </PageShell>
  )
}
