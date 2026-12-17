import { FlaskConical, TrendingDown, TrendingUp } from 'lucide-react'
import { useNavigate, useParams } from 'react-router'
import { docById, fmtDate, labs, memberPath, slug, status, type Member, type Source } from './data'
import { TrendChart } from './TrendChart'
import { Card, Empty, PageHeader, SourceChip, StatusBadge } from './ui'

export function LabsView({ member, onOpen }: { member: Member; onOpen: (s: Source) => void }) {
  const mine = labs.filter((l) => l.memberId === member.id)
  const { test } = useParams()
  const navigate = useNavigate()
  const series = mine.find((l) => slug(l.test) === test) ?? mine[0]

  if (!series)
    return (
      <>
        <PageHeader title="Lab trends" />
        <Empty
          icon={FlaskConical}
          title="No lab results yet"
          sub={`Upload a lab report for ${member.name.split(' ')[0]} and values will appear here automatically.`}
        />
      </>
    )

  const last = series.points.at(-1)!
  const first = series.points[0]
  const delta = last.value - first.value

  return (
    <>
      <PageHeader
        title="Lab trends"
        sub={`${mine.length} tests across ${new Set(mine.flatMap((l) => l.points.map((p) => p.docId))).size} reports, normalised to LOINC codes`}
      />

      <div className="grid gap-5 lg:grid-cols-[300px_1fr]">
        {/* test picker: horizontal scroll on mobile, list on desktop */}
        <div className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-1 [scrollbar-width:none] lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0">
          {mine.map((l) => {
            const v = l.points.at(-1)!.value
            const active = l.test === series.test
            return (
              <button
                key={l.test}
                onClick={() => navigate(`${memberPath(member.id)}/labs/${slug(l.test)}`, { replace: true })}
                className={`w-56 shrink-0 snap-start rounded-2xl border p-3.5 text-left transition lg:w-auto ${
                  active
                    ? 'border-teal-500 bg-teal-50/60 shadow-sm ring-1 ring-teal-500 dark:border-teal-500 dark:bg-teal-500/10'
                    : 'border-stone-200 bg-white hover:border-stone-300 dark:border-stone-800 dark:bg-stone-900 dark:hover:border-stone-700'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-sm font-medium text-stone-800 dark:text-stone-200">{l.test}</span>
                  <StatusBadge s={status(v, l.range)} />
                </div>
                <div className="mt-2 flex items-end justify-between gap-3">
                  <span className="text-xl font-semibold tabular-nums text-stone-900 dark:text-stone-50">
                    {v} <span className="text-xs font-normal text-stone-500">{l.unit}</span>
                  </span>
                  <div className="w-24">
                    <TrendChart series={l} height={34} compact />
                  </div>
                </div>
              </button>
            )
          })}
        </div>

        <div className="min-w-0 space-y-5">
          <Card className="p-5 sm:p-6">
            <div className="mb-4 flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-stone-400">LOINC {series.loinc}</p>
                <h2 className="text-lg font-semibold text-stone-900 dark:text-stone-50">{series.test}</h2>
                <p className="text-sm text-stone-500 dark:text-stone-400">
                  Reference range {series.range[0]}–{series.range[1]} {series.unit}
                </p>
              </div>
              <div className="text-right">
                <div className="text-3xl font-semibold tabular-nums tracking-tight text-stone-900 dark:text-stone-50">
                  {last.value}
                  <span className="ml-1 text-sm font-normal text-stone-500">{series.unit}</span>
                </div>
                {series.points.length > 1 && (
                  <p className="inline-flex items-center gap-1 text-sm text-stone-500 dark:text-stone-400">
                    {delta < 0 ? <TrendingDown className="size-4" /> : <TrendingUp className="size-4" />}
                    {delta > 0 ? '+' : ''}
                    {Number(delta.toFixed(2))} since {fmtDate(first.date, { month: 'short', year: 'numeric' })}
                  </p>
                )}
              </div>
            </div>
            <TrendChart key={series.test} series={series} height={280} onOpen={onOpen} />
          </Card>

          {/* the table view of the chart */}
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-stone-50 text-left text-xs uppercase tracking-wider text-stone-500 dark:bg-stone-800/50 dark:text-stone-400">
                  <tr>
                    <th className="px-5 py-3 font-medium">Date</th>
                    <th className="px-5 py-3 text-right font-medium">Value</th>
                    <th className="px-5 py-3 font-medium">Status</th>
                    <th className="px-5 py-3 font-medium">Source</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
                  {[...series.points].reverse().map((p) => (
                    <tr key={p.date} className="transition hover:bg-stone-50 dark:hover:bg-stone-800/40">
                      <td className="whitespace-nowrap px-5 py-3 text-stone-700 dark:text-stone-300">
                        {fmtDate(p.date)}
                      </td>
                      <td className="px-5 py-3 text-right font-medium tabular-nums text-stone-900 dark:text-stone-100">
                        {p.value} <span className="font-normal text-stone-400">{series.unit}</span>
                      </td>
                      <td className="px-5 py-3">
                        <StatusBadge s={status(p.value, series.range)} />
                      </td>
                      <td className="whitespace-nowrap px-5 py-3">
                        <SourceChip
                          src={{
                            docId: p.docId,
                            page: p.page,
                            quote: `${series.test}   ${p.value}   ${series.unit}   ${series.range[0]} - ${series.range[1]}`,
                          }}
                          onOpen={onOpen}
                          label={`${docById(p.docId).source.split(' ')[0]} · p.${p.page}`}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      </div>
    </>
  )
}
