import { Moon, Pill, Sun, Sunset } from 'lucide-react'
import { useState } from 'react'
import { fmtDate, meds, type Member, type Source } from './data'
import { Card, Empty, PageHeader, Segmented, SourceChip } from './ui'

const slots = [
  { icon: Sun, label: 'Morning' },
  { icon: Sunset, label: 'Afternoon' },
  { icon: Moon, label: 'Night' },
]

/** Turns "1-0-1" into three morning/afternoon/night pills; anything else (SOS, BD…) shows as written. */
function Schedule({ freq }: { freq: string }) {
  const parts = freq.split('-')
  if (parts.length !== 3)
    return (
      <span className="rounded-lg bg-stone-100 px-2.5 py-1 text-xs font-medium text-stone-700 dark:bg-stone-800 dark:text-stone-300">
        {freq === 'SOS' ? 'Only when needed (SOS)' : freq}
      </span>
    )
  return (
    <div className="flex gap-1.5" aria-label={`Schedule ${freq}`}>
      {slots.map(({ icon: Icon, label }, i) => {
        const on = parts[i] !== '0'
        return (
          <span
            key={label}
            title={`${label}: ${parts[i]}`}
            className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium ${
              on
                ? 'bg-teal-50 text-teal-800 dark:bg-teal-500/15 dark:text-teal-200'
                : 'bg-stone-50 text-stone-300 dark:bg-stone-800/50 dark:text-stone-600'
            }`}
          >
            <Icon className="size-3.5" />
            <span className="hidden sm:inline">{label}</span>
          </span>
        )
      })}
    </div>
  )
}

export function MedicationsView({ member, onOpen }: { member: Member; onOpen: (s: Source) => void }) {
  const [tab, setTab] = useState<'active' | 'past'>('active')
  const mine = meds.filter((m) => m.memberId === member.id)
  const list = mine.filter((m) => m.active === (tab === 'active'))

  return (
    <>
      <PageHeader
        title="Medications"
        sub="Exactly as written on the prescription. Talk to your doctor before changing anything."
        action={
          <Segmented
            value={tab}
            onChange={setTab}
            options={[
              { value: 'active', label: `Active · ${mine.filter((m) => m.active).length}` },
              { value: 'past', label: `Past · ${mine.filter((m) => !m.active).length}` },
            ]}
          />
        }
      />
      {list.length === 0 ? (
        <Empty
          icon={Pill}
          title={`No ${tab} medicines`}
          sub="Medicines are pulled from prescriptions and discharge summaries you upload."
        />
      ) : (
        <div key={tab} className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((m) => (
            <Card
              key={m.name}
              className="flex animate-fade-up flex-col p-5 transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="flex items-start gap-3">
                <span
                  className={`grid size-10 shrink-0 place-items-center rounded-xl ${m.active ? 'bg-teal-600 text-white' : 'bg-stone-100 text-stone-400 dark:bg-stone-800'}`}
                >
                  <Pill className="size-5" />
                </span>
                <div className="min-w-0">
                  <h3 className="font-semibold text-stone-900 dark:text-stone-50">{m.name}</h3>
                  <p className="text-sm text-stone-500 dark:text-stone-400">
                    {m.strength} · {m.form}
                  </p>
                </div>
              </div>
              <div className="mt-4">
                <Schedule freq={m.frequency} />
              </div>
              <dl className="mt-4 grid grid-cols-2 gap-y-2 text-sm">
                {m.timing && (
                  <>
                    <dt className="text-stone-400">Timing</dt>
                    <dd className="text-stone-700 dark:text-stone-300">{m.timing}</dd>
                  </>
                )}
                {m.duration && (
                  <>
                    <dt className="text-stone-400">Duration</dt>
                    <dd className="text-stone-700 dark:text-stone-300">{m.duration}</dd>
                  </>
                )}
                <dt className="text-stone-400">Prescribed</dt>
                <dd className="text-stone-700 dark:text-stone-300">{fmtDate(m.prescribedOn)}</dd>
              </dl>
              <div className="mt-auto flex items-center justify-between border-t border-stone-100 pt-3 text-xs dark:border-stone-800">
                <span className="truncate text-stone-500">{m.prescriber}</span>
                <SourceChip src={m.source} onOpen={onOpen} />
              </div>
            </Card>
          ))}
        </div>
      )}
    </>
  )
}
