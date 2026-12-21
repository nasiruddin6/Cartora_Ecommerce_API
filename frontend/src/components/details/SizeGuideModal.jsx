import { Ruler } from 'lucide-react'
import { SIZE_CHARTS } from '../../data/sizes'
import Modal from '../ui/Modal'

export default function SizeGuideModal({ open, onClose, kind }) {
  const chart = SIZE_CHARTS[kind]
  if (!chart) return null

  return (
    <Modal open={open} onClose={onClose} title="Size Guide" size="lg">
      <p className="mt-5 flex items-center gap-2 self-start rounded-lg bg-linear-to-r from-brand-blue to-brand px-4 py-2 text-sm font-medium">
        <Ruler aria-hidden="true" className="size-4" />
        {chart.title}
      </p>
      <div className="gradient-outline mt-5 overflow-x-auto rounded-xl bg-[#1b0326]/60">
        <table className="w-full min-w-max text-left text-sm">
          <thead>
            <tr className="border-b border-white/20 text-white/70">
              {chart.columns.map((column) => (
                <th key={column} scope="col" className="px-4 py-3 font-medium">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {chart.rows.map(([size, ...values]) => (
              <tr key={size} className="border-b border-white/10 last:border-0">
                <th scope="row" className="px-4 py-3 font-medium">
                  {size}
                </th>
                {values.map((value, index) => (
                  <td key={chart.columns[index + 1]} className="px-4 py-3 text-white/80 tabular-nums">
                    {value}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <section className="gradient-outline mt-5 rounded-xl bg-[#1b0326]/60 p-5">
        <h3 className="font-heading text-xl font-semibold">How to Measure</h3>
        <dl className="mt-3 grid gap-4 text-sm sm:grid-cols-2">
          {chart.tips.map(([term, text]) => (
            <div key={term}>
              <dt className="font-medium">{term}</dt>
              <dd className="mt-1 text-white/65">{text}</dd>
            </div>
          ))}
        </dl>
      </section>
    </Modal>
  )
}
