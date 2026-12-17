import {
  Check,
  FileHeart,
  FileText,
  FlaskConical,
  Hospital,
  Loader2,
  ScanLine,
  Search,
  UploadCloud,
} from 'lucide-react'
import { useState } from 'react'
import { docs, fmtDate, type DocType, type Member, type Source } from './data'
import { Card, Empty, PageHeader } from './ui'

const typeIcon: Record<DocType, typeof FileText> = {
  'Lab report': FlaskConical,
  Prescription: FileHeart,
  'Discharge summary': Hospital,
  Scan: ScanLine,
}

// Mirrors the backend ingestion stages from the architecture doc.
const stages = ['Uploaded', 'Text extraction', 'Field extraction', 'Normalise & embed']

function Pipeline({ at }: { at: number }) {
  return (
    <ol className="mt-4 grid grid-cols-4 gap-2">
      {stages.map((s, i) => {
        const state = i < at ? 'done' : i === at ? 'now' : 'todo'
        return (
          <li key={s} className="min-w-0">
            <div className="h-1.5 overflow-hidden rounded-full bg-stone-200 dark:bg-stone-800">
              <div
                className={`h-full rounded-full ${
                  state === 'done'
                    ? 'w-full bg-teal-600'
                    : state === 'now'
                      ? 'w-1/2 animate-progress bg-teal-500'
                      : 'w-0'
                }`}
              />
            </div>
            <p
              className={`mt-1.5 flex items-center gap-1 truncate text-[11px] ${state === 'todo' ? 'text-stone-400' : 'text-stone-700 dark:text-stone-300'}`}
            >
              {state === 'done' && <Check className="size-3 shrink-0 text-teal-600" />}
              {state === 'now' && <Loader2 className="size-3 shrink-0 animate-spin text-teal-600" />}
              <span className="truncate">{s}</span>
            </p>
          </li>
        )
      })}
    </ol>
  )
}

export function DocumentsView({ member, onOpen }: { member: Member; onOpen: (s: Source) => void }) {
  const [drag, setDrag] = useState(false)
  const [filter, setFilter] = useState<DocType | 'All'>('All')
  const [qry, setQry] = useState('')
  const mine = docs.filter((d) => d.memberId === member.id)
  const processing = mine.filter((d) => d.status === 'processing')
  const shown = mine
    .filter((d) => d.status === 'ready' && (filter === 'All' || d.type === filter))
    .filter((d) => `${d.title} ${d.source}`.toLowerCase().includes(qry.toLowerCase()))
    .sort((a, b) => b.date.localeCompare(a.date))
  const types = [...new Set(mine.map((d) => d.type))]

  return (
    <>
      <PageHeader title="Documents" sub="Every report stays linked to its original pages, so answers can cite them." />

      {/* UI-only dropzone: highlights on drag, does not upload. */}
      <label
        onDragOver={(e) => {
          e.preventDefault()
          setDrag(true)
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDrag(false)
        }}
        className={`group mb-6 flex cursor-pointer flex-col items-center rounded-2xl border-2 border-dashed px-6 py-10 text-center transition ${
          drag
            ? 'scale-[1.01] border-teal-500 bg-teal-50 dark:bg-teal-500/10'
            : 'border-stone-300 bg-white hover:border-teal-400 hover:bg-teal-50/40 dark:border-stone-700 dark:bg-stone-900 dark:hover:border-teal-700 dark:hover:bg-teal-500/5'
        }`}
      >
        <input type="file" accept=".pdf,image/*" multiple className="sr-only" onChange={(e) => (e.target.value = '')} />
        <span
          className={`mb-3 grid size-12 place-items-center rounded-2xl bg-teal-600 text-white shadow-lg shadow-teal-600/25 transition ${drag ? '-translate-y-1' : 'group-hover:-translate-y-0.5'}`}
        >
          <UploadCloud className="size-6" />
        </span>
        <p className="font-medium text-stone-800 dark:text-stone-200">
          {drag ? 'Drop to add' : 'Drop reports here or browse'}
        </p>
        <p className="mt-1 text-sm text-stone-500">
          PDFs, photos or scans · lab reports, prescriptions, discharge summaries
        </p>
      </label>

      {processing.map((d) => (
        <Card key={d.id} className="mb-6 p-4">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300">
              <ScanLine className="size-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium text-stone-900 dark:text-stone-100">{d.title}</p>
              <p className="text-sm text-stone-500">
                {d.source} · {d.pages} pages · scanned, using OCR
              </p>
            </div>
          </div>
          <Pipeline at={2} />
        </Card>
      ))}

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:px-0">
          {(['All', ...types] as const).map((t) => (
            <button
              key={t}
              onClick={() => setFilter(t)}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
                filter === t
                  ? 'bg-stone-900 text-white dark:bg-white dark:text-stone-900'
                  : 'bg-stone-100 text-stone-600 hover:bg-stone-200 dark:bg-stone-800 dark:text-stone-300 dark:hover:bg-stone-700'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
        <label className="relative sm:ml-auto sm:w-64">
          <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-stone-400" />
          <input
            value={qry}
            onChange={(e) => setQry(e.target.value)}
            placeholder="Search documents"
            className="w-full rounded-xl border border-stone-200 bg-white py-2 pr-3 pl-9 text-sm outline-none transition focus:border-teal-400 focus:ring-4 focus:ring-teal-500/10 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-100"
          />
        </label>
      </div>

      {shown.length === 0 ? (
        <Empty icon={FileText} title="No documents" sub="Try another filter, or drop a report above." />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {shown.map((d) => {
            const Icon = typeIcon[d.type]
            return (
              <button
                key={d.id}
                onClick={() => onOpen({ docId: d.id, page: 1, quote: `${d.title} — ${d.source}` })}
                className="group flex animate-fade-up items-start gap-3 rounded-2xl border border-stone-200 bg-white p-4 text-left transition hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-md dark:border-stone-800 dark:bg-stone-900 dark:hover:border-teal-800"
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-stone-100 text-stone-600 transition group-hover:bg-teal-600 group-hover:text-white dark:bg-stone-800 dark:text-stone-300">
                  <Icon className="size-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium text-stone-900 dark:text-stone-100">{d.title}</span>
                  <span className="block truncate text-sm text-stone-500">{d.source}</span>
                  <span className="mt-2 flex flex-wrap items-center gap-1.5 text-xs text-stone-500">
                    <span>{fmtDate(d.date)}</span>
                    <span aria-hidden>·</span>
                    <span>
                      {d.pages} {d.pages === 1 ? 'page' : 'pages'}
                    </span>
                    <span className="rounded-md bg-stone-100 px-1.5 py-0.5 font-medium uppercase tracking-wide text-[10px] dark:bg-stone-800">
                      {d.method === 'ocr' ? 'OCR' : 'PDF'}
                    </span>
                  </span>
                </span>
              </button>
            )
          })}
        </div>
      )}
    </>
  )
}
