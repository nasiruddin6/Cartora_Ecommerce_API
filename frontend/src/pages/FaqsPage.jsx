import { Plus } from 'lucide-react'
import PageIntro from '../components/layout/PageIntro'
import PageShell from '../components/layout/PageShell'
import { FAQS } from '../data/faqs'

export default function FaqsPage() {
  return (
    <PageShell>
      <PageIntro title="FAQs" text="Got questions? We’ve got answers." />
      <div className="mx-auto max-w-250 space-y-3">
        {FAQS.map(({ question, answer }) => (
          <details
            key={question}
            name="faq"
            className="group rounded-lg border border-white/10 bg-linear-to-r from-white/8 to-white/3 transition-colors duration-200 open:border-brand/60"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-lg px-5 py-4 transition-colors duration-200 hover:text-brand-light focus-visible:outline-2 focus-visible:outline-brand [&::-webkit-details-marker]:hidden">
              {question}
              <Plus
                aria-hidden="true"
                className="size-5 shrink-0 transition-transform duration-200 group-open:rotate-45"
              />
            </summary>
            <p className="px-5 pb-5 text-sm leading-relaxed text-white/70">{answer}</p>
          </details>
        ))}
      </div>
    </PageShell>
  )
}
