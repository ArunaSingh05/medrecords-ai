import { ArrowRight, CalendarDays, FileText, FlaskConical, MessageSquareText, Pill, Sparkles } from 'lucide-react'
import { docs, fmtDate, labs, meds, status, type Member, type Source, type View } from './data'
import { TrendChart } from './TrendChart'
import { Card, StatusBadge } from './ui'

export function OverviewView({
  member,
  go,
  onOpen,
}: {
  member: Member
  go: (v: View) => void
  onOpen: (s: Source) => void
}) {
  const myDocs = docs.filter((d) => d.memberId === member.id).sort((a, b) => b.date.localeCompare(a.date))
  const myLabs = labs.filter((l) => l.memberId === member.id)
  const myMeds = meds.filter((m) => m.memberId === member.id && m.active)
  const flagged = myLabs.filter((l) => status(l.points.at(-1)!.value, l.range) !== 'ok')
  const first = member.name.split(' ')[0]

  const tiles = [
    { label: 'Documents', value: myDocs.length, icon: FileText, view: 'docs' as View },
    { label: 'Lab tests tracked', value: myLabs.length, icon: FlaskConical, view: 'labs' as View },
    { label: 'Active medicines', value: myMeds.length, icon: Pill, view: 'meds' as View },
    {
      label: 'Last report',
      value: myDocs[0] ? fmtDate(myDocs[0].date, { day: 'numeric', month: 'short' }) : '—',
      icon: CalendarDays,
      view: 'docs' as View,
    },
  ]

  return (
    <div className="space-y-6">
      {/* hero */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-teal-700 via-teal-600 to-emerald-600 p-6 text-white shadow-xl shadow-teal-900/10 sm:p-8">
        <div className="pointer-events-none absolute -top-24 -right-16 size-72 rounded-full bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-32 left-1/3 size-72 rounded-full bg-emerald-300/20 blur-3xl" />
        <p className="relative text-sm text-teal-100">
          {fmtDate('2026-12-17', { weekday: 'long', day: 'numeric', month: 'long' })}
        </p>
        <h1 className="relative mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
          {member.relation === 'You' ? `Hello, ${first}` : `${first}’s health records`}
        </h1>
        <p className="relative mt-1 max-w-lg text-teal-50/90">
          Ask anything about the reports on file. Every answer links back to the page it came from.
        </p>
        <button
          onClick={() => go('ask')}
          className="relative mt-5 flex w-full max-w-xl items-center gap-3 rounded-2xl bg-white/95 px-4 py-3 text-left text-stone-500 shadow-lg transition hover:bg-white hover:shadow-xl active:scale-[0.99]"
        >
          <Sparkles className="size-5 text-teal-600" />
          <span className="flex-1 truncate">e.g. “How has my HbA1c changed this year?”</span>
          <span className="grid size-8 place-items-center rounded-xl bg-teal-700 text-white">
            <ArrowRight className="size-4" />
          </span>
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {tiles.map((t) => (
          <button key={t.label} onClick={() => go(t.view)} className="group text-left">
            <Card className="h-full p-4 transition group-hover:-translate-y-0.5 group-hover:shadow-md">
              <t.icon className="size-5 text-stone-400 transition group-hover:text-teal-600" />
              <p className="mt-3 text-2xl font-semibold tabular-nums tracking-tight text-stone-900 dark:text-stone-50">
                {t.value}
              </p>
              <p className="text-sm text-stone-500 dark:text-stone-400">{t.label}</p>
            </Card>
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="p-5 lg:col-span-3">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold text-stone-900 dark:text-stone-50">Worth discussing at your next visit</h2>
            <button
              onClick={() => go('labs')}
              className="text-sm font-medium text-teal-700 hover:underline dark:text-teal-400"
            >
              All labs
            </button>
          </div>
          {flagged.length === 0 ? (
            <p className="py-6 text-center text-sm text-stone-500">
              Latest results are all within the lab’s reference ranges.
            </p>
          ) : (
            <ul className="divide-y divide-stone-100 dark:divide-stone-800">
              {flagged.map((l) => {
                const p = l.points.at(-1)!
                return (
                  <li key={l.test} className="flex items-center gap-4 py-3">
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-stone-800 dark:text-stone-200">{l.test}</p>
                      <p className="text-xs text-stone-500">
                        {p.value} {l.unit} · ref {l.range[0]}–{l.range[1]} ·{' '}
                        {fmtDate(p.date, { day: 'numeric', month: 'short' })}
                      </p>
                    </div>
                    <div className="hidden w-28 sm:block">
                      <TrendChart series={l} height={34} compact />
                    </div>
                    <StatusBadge s={status(p.value, l.range)} />
                  </li>
                )
              })}
            </ul>
          )}
          <p className="mt-3 text-xs text-stone-400">
            Flags compare against the printed reference range only. They are not a diagnosis.
          </p>
        </Card>

        <Card className="p-5 lg:col-span-2">
          <h2 className="mb-4 font-semibold text-stone-900 dark:text-stone-50">Timeline</h2>
          <ol className="relative space-y-4 before:absolute before:top-2 before:bottom-2 before:left-[7px] before:w-px before:bg-stone-200 dark:before:bg-stone-800">
            {myDocs.slice(0, 5).map((d) => (
              <li key={d.id} className="relative pl-7">
                <span
                  className={`absolute top-1.5 left-0 size-[15px] rounded-full border-[3px] border-white dark:border-stone-900 ${d.status === 'processing' ? 'animate-pulse bg-amber-400' : 'bg-teal-600'}`}
                />
                <button
                  onClick={() => onOpen({ docId: d.id, page: 1, quote: `${d.title} — ${d.source}` })}
                  className="text-left"
                >
                  <p className="text-sm font-medium text-stone-800 hover:text-teal-700 dark:text-stone-200 dark:hover:text-teal-300">
                    {d.title}
                  </p>
                  <p className="text-xs text-stone-500">
                    {fmtDate(d.date)} · {d.source}
                    {d.status === 'processing' && ' · processing'}
                  </p>
                </button>
              </li>
            ))}
            {myDocs.length === 0 && <li className="pl-7 text-sm text-stone-500">No reports yet.</li>}
          </ol>
          <button
            onClick={() => go('ask')}
            className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-teal-700 hover:underline dark:text-teal-400"
          >
            <MessageSquareText className="size-4" /> Ask about these reports
          </button>
        </Card>
      </div>
    </div>
  )
}
