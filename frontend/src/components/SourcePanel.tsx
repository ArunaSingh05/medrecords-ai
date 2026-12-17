import { ChevronLeft, ChevronRight, Download, ScanText, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { docById, fmtDate, members, type Source } from './data'

// Placeholder page lines so the preview reads like a real report.
const filler = ['Sample collected: 08:15  ·  Reported: 14:30', 'Verified against original document']

/** Slide-over (desktop) / bottom sheet (mobile) showing the cited page with the quote highlighted. */
export function SourcePanel({ src, onClose }: { src: Source | null; onClose: () => void }) {
  // Keep the last source rendered while the panel animates out.
  const [shown, setShown] = useState(src)
  const [page, setPage] = useState(1)
  if (src && src !== shown) {
    setShown(src)
    setPage(src.page)
  }

  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [onClose])

  const open = !!src
  const doc = shown && docById(shown.docId)
  const who = doc && members.find((m) => m.id === doc.memberId)

  return (
    <>
      <div
        onClick={onClose}
        className={`fixed inset-0 z-40 bg-stone-950/30 backdrop-blur-[2px] transition-opacity duration-300 ${open ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
      />
      <aside
        aria-hidden={!open}
        aria-label="Source document"
        className={`fixed z-50 flex flex-col bg-stone-50 shadow-2xl transition-transform duration-400 ease-[cubic-bezier(.2,.8,.2,1)] dark:bg-stone-950
          inset-x-0 bottom-0 h-[88dvh] rounded-t-3xl
          md:inset-x-auto md:top-0 md:right-0 md:h-dvh md:w-[480px] md:rounded-none md:rounded-l-3xl
          ${open ? 'translate-y-0 md:translate-x-0' : 'translate-y-full md:translate-x-full md:translate-y-0'}`}
      >
        <div className="mx-auto mt-2 h-1.5 w-10 rounded-full bg-stone-300 md:hidden dark:bg-stone-700" />
        {doc && shown && (
          <>
            <header className="flex items-start gap-3 border-b border-stone-200 px-5 py-4 dark:border-stone-800">
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium uppercase tracking-wider text-teal-700 dark:text-teal-400">
                  Cited source
                </p>
                <h2 className="truncate font-semibold text-stone-900 dark:text-stone-50">{doc.title}</h2>
                <p className="text-sm text-stone-500 dark:text-stone-400">
                  {doc.source} · {fmtDate(doc.date)}
                </p>
              </div>
              <button
                className="rounded-lg p-2 text-stone-500 hover:bg-stone-200/70 dark:hover:bg-stone-800"
                aria-label="Download (preview only)"
              >
                <Download className="size-4" />
              </button>
              <button
                onClick={onClose}
                className="rounded-lg p-2 text-stone-500 hover:bg-stone-200/70 dark:hover:bg-stone-800"
                aria-label="Close"
              >
                <X className="size-4" />
              </button>
            </header>

            <div className="flex-1 overflow-y-auto p-5">
              {/* faux paper page */}
              <div
                key={page}
                className="animate-fade-up rounded-lg bg-white p-6 font-mono text-[12px] leading-relaxed text-stone-700 shadow-sm ring-1 ring-stone-200 dark:bg-stone-100 dark:text-stone-800"
              >
                <div className="mb-4 flex items-center justify-between border-b border-stone-200 pb-3 font-sans">
                  <span className="font-bold tracking-tight text-stone-900">{doc.source}</span>
                  <span className="text-[11px] text-stone-400">
                    Page {page} of {doc.pages}
                  </span>
                </div>
                <p>
                  Patient: {who?.name} · Age {who?.age}
                </p>
                <p className="mb-4">Date: {fmtDate(doc.date)}</p>
                {filler.map((f) => (
                  <p key={f} className="text-stone-400">
                    {f}
                  </p>
                ))}
                <div className="my-4 h-px bg-stone-200" />
                {doc.type === 'Lab report' && <p className="text-stone-400">Test Result Unit Reference</p>}
                {page === shown.page && shown.quote ? (
                  <p className="-mx-1 my-1 rounded bg-amber-200/70 px-1 py-0.5 font-semibold text-stone-900 animate-highlight">
                    {shown.quote}
                  </p>
                ) : (
                  <p className="my-1 text-stone-400">…</p>
                )}
                {Array.from({ length: 8 }, (_, i) => (
                  <div
                    key={i}
                    className="my-2 h-2 rounded bg-stone-100"
                    style={{ width: `${55 + ((i * 37) % 40)}%` }}
                  />
                ))}
                <p className="mt-6 text-right font-sans text-[11px] text-stone-400">— authorised signatory —</p>
              </div>
            </div>

            <footer className="flex items-center justify-between gap-3 border-t border-stone-200 px-5 py-3 text-sm dark:border-stone-800">
              <span className="inline-flex items-center gap-1.5 text-stone-500 dark:text-stone-400">
                <ScanText className="size-4" />
                Read by {doc.method === 'ocr' ? 'OCR' : 'PDF text'}
              </span>
              <div className="flex items-center gap-1">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage(page - 1)}
                  className="rounded-lg p-1.5 hover:bg-stone-200/70 disabled:opacity-30 dark:hover:bg-stone-800"
                  aria-label="Previous page"
                >
                  <ChevronLeft className="size-4" />
                </button>
                <span className="tabular-nums text-stone-600 dark:text-stone-300">
                  {page} / {doc.pages}
                </span>
                <button
                  disabled={page >= doc.pages}
                  onClick={() => setPage(page + 1)}
                  className="rounded-lg p-1.5 hover:bg-stone-200/70 disabled:opacity-30 dark:hover:bg-stone-800"
                  aria-label="Next page"
                >
                  <ChevronRight className="size-4" />
                </button>
              </div>
            </footer>
          </>
        )}
      </aside>
    </>
  )
}
