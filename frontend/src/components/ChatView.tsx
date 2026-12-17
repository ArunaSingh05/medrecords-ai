import {
  ArrowUp,
  Copy,
  Mic,
  Paperclip,
  ShieldCheck,
  Sparkles,
  SquarePen,
  ThumbsDown,
  ThumbsUp,
  Wrench,
} from 'lucide-react'
import { Fragment, useEffect, useRef, useState } from 'react'
import { demoReply, docById, labs, starterChat, suggestions, type ChatMessage, type Member, type Source } from './data'
import { TrendChart } from './TrendChart'
import { Avatar, Card } from './ui'

const TOKEN = /(\*\*[^*]+\*\*|\[\d+\])/

function RichText({ text, citations, onOpen }: { text: string; citations?: Source[]; onOpen: (s: Source) => void }) {
  return (
    <>
      {text.split(TOKEN).map((part, i) => {
        if (part.startsWith('**'))
          return (
            <strong key={i} className="font-semibold text-stone-900 dark:text-white">
              {part.slice(2, -2)}
            </strong>
          )
        const n = part.match(/^\[(\d+)\]$/)?.[1]
        const src = n && citations?.[+n - 1]
        if (src)
          return (
            <button
              key={i}
              onClick={() => onOpen(src)}
              title={`${docById(src.docId).title}, page ${src.page}`}
              className="mx-0.5 inline-grid h-[18px] min-w-[18px] -translate-y-px place-items-center rounded-md bg-teal-100 px-1 align-middle text-[11px] font-semibold text-teal-800 transition hover:bg-teal-600 hover:text-white dark:bg-teal-500/20 dark:text-teal-200 dark:hover:bg-teal-500"
            >
              {n}
            </button>
          )
        return <Fragment key={i}>{part}</Fragment>
      })}
    </>
  )
}

function Trace({ steps, shown, streaming }: { steps: ChatMessage['trace']; shown: number; streaming?: boolean }) {
  if (!steps) return null
  const visible = steps.slice(0, shown)
  const total = steps.reduce((a, s) => a + s.ms, 0)
  return (
    <details className="group mb-3 text-sm" open={streaming}>
      <summary className="inline-flex cursor-pointer list-none items-center gap-2 rounded-full border border-stone-200 bg-stone-50 px-3 py-1 text-xs text-stone-600 transition hover:border-stone-300 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-400">
        <Wrench className="size-3.5" />
        {streaming ? (
          <span className="animate-shimmer bg-gradient-to-r from-stone-500 via-stone-900 to-stone-500 bg-[length:200%_100%] bg-clip-text text-transparent dark:from-stone-500 dark:via-white dark:to-stone-500">
            Working… {visible.at(-1)?.tool ?? 'planning'}
          </span>
        ) : (
          <>
            Used {steps.length} tools · {(total / 1000).toFixed(1)}s
          </>
        )}
      </summary>
      <ol className="mt-2 space-y-1.5 border-l-2 border-stone-200 pl-4 dark:border-stone-800">
        {visible.map((s) => (
          <li key={s.tool} className="animate-fade-up">
            <span className="font-medium text-stone-800 dark:text-stone-200">{s.tool}</span>
            <span className="ml-2 text-xs tabular-nums text-stone-400">{s.ms} ms</span>
            <code className="mt-0.5 block truncate font-mono text-[11px] text-stone-500 dark:text-stone-400">
              {s.detail}
            </code>
          </li>
        ))}
      </ol>
    </details>
  )
}

type Msg = ChatMessage & { shownTrace?: number }

function Message({ m, member, onOpen }: { m: Msg; member: Member; onOpen: (s: Source) => void }) {
  if (m.role === 'user')
    return (
      <div className="flex animate-fade-up justify-end gap-3">
        <p className="max-w-[85%] rounded-2xl rounded-br-md bg-teal-700 px-4 py-2.5 text-[15px] text-white shadow-sm dark:bg-teal-600">
          {m.text}
        </p>
        <Avatar m={member} size="sm" />
      </div>
    )

  const series = m.chart ? labs.find((l) => l.memberId === member.id && l.test === m.chart) : undefined
  const done = !m.streaming
  return (
    <div className="flex animate-fade-up gap-3">
      <span className="grid size-7 shrink-0 place-items-center rounded-full bg-gradient-to-br from-teal-500 to-emerald-600 text-white shadow-sm">
        <Sparkles className="size-3.5" />
      </span>
      <div className="min-w-0 flex-1">
        <Trace steps={m.trace} shown={m.shownTrace ?? m.trace?.length ?? 0} streaming={m.streaming} />
        <p className="text-[15px] leading-7 text-stone-700 dark:text-stone-300">
          <RichText text={m.text} citations={m.citations} onOpen={onOpen} />
          {m.streaming && m.text && (
            <span className="ml-0.5 inline-block h-4 w-1.5 translate-y-0.5 animate-pulse rounded-sm bg-teal-600" />
          )}
        </p>
        {m.streaming && !m.text && (
          <div className="flex gap-1 py-2" aria-label="Thinking">
            {[0, 150, 300].map((d) => (
              <span
                key={d}
                className="size-1.5 animate-bounce rounded-full bg-stone-400"
                style={{ animationDelay: `${d}ms` }}
              />
            ))}
          </div>
        )}

        {done && series && (
          <Card className="mt-3 animate-fade-up p-4">
            <div className="mb-1 flex items-baseline justify-between">
              <span className="text-sm font-medium text-stone-800 dark:text-stone-200">{series.test}</span>
              <span className="text-xs text-stone-400">{series.unit} · tap a point for its page</span>
            </div>
            <TrendChart series={series} height={180} onOpen={onOpen} />
          </Card>
        )}

        {done && m.citations && (
          <div className="mt-3 flex animate-fade-up flex-wrap gap-2">
            {m.citations.map((c, i) => {
              const d = docById(c.docId)
              return (
                <button
                  key={i}
                  onClick={() => onOpen(c)}
                  className="group flex items-center gap-2 rounded-xl border border-stone-200 bg-white px-2.5 py-1.5 text-left text-xs transition hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-sm dark:border-stone-800 dark:bg-stone-900 dark:hover:border-teal-700"
                >
                  <span className="grid size-5 place-items-center rounded-md bg-teal-100 font-semibold text-teal-800 dark:bg-teal-500/20 dark:text-teal-200">
                    {i + 1}
                  </span>
                  <span>
                    <span className="block font-medium text-stone-800 dark:text-stone-200">{d.title}</span>
                    <span className="text-stone-500">
                      {d.source} · p.{c.page}
                    </span>
                  </span>
                </button>
              )
            })}
          </div>
        )}

        {done && (
          <div className="mt-3 flex items-center gap-1 text-stone-400">
            {[Copy, ThumbsUp, ThumbsDown].map((I, i) => (
              <button
                key={i}
                className="rounded-md p-1.5 transition hover:bg-stone-100 hover:text-stone-700 dark:hover:bg-stone-800 dark:hover:text-stone-200"
                aria-label={['Copy', 'Helpful', 'Not helpful'][i]}
              >
                <I className="size-3.5" />
              </button>
            ))}
            <span className="ml-2 inline-flex items-center gap-1 text-[11px]">
              <ShieldCheck className="size-3.5 text-emerald-600" /> Not a diagnosis. Check with your doctor.
            </span>
          </div>
        )}
      </div>
    </div>
  )
}

export function ChatView({ member, onOpen }: { member: Member; onOpen: (s: Source) => void }) {
  const [msgs, setMsgs] = useState<Msg[]>(member.id === 'me' ? starterChat : [])
  const [input, setInput] = useState('')
  const scroller = useRef<HTMLDivElement>(null)
  const nextId = useRef(100)
  const busy = msgs.at(-1)?.streaming

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: 'smooth' })
  }, [msgs])

  const patch = (id: number, p: Partial<Msg>) => setMsgs((ms) => ms.map((m) => (m.id === id ? { ...m, ...p } : m)))

  // UI-only: plays back a canned reply so the streaming look can be previewed. No network.
  const send = (q: string) => {
    if (!q.trim() || busy) return
    const id = (nextId.current += 2)
    setInput('')
    setMsgs((ms) => [
      ...ms,
      { id, role: 'user', text: q.trim() },
      { ...demoReply, id: id + 1, role: 'assistant', text: '', streaming: true, shownTrace: 0 },
    ])
    const steps = demoReply.trace!.length
    for (let i = 1; i <= steps; i++) setTimeout(() => patch(id + 1, { shownTrace: i }), 550 * i)
    const tokens = demoReply.text.split(TOKEN).flatMap((p) => (TOKEN.test(p) ? [p] : p.split(/(?<= )/)))
    tokens.forEach((_, i) =>
      setTimeout(
        () => patch(id + 1, { text: tokens.slice(0, i + 1).join(''), streaming: i < tokens.length - 1 }),
        550 * (steps + 1) + i * 45,
      ),
    )
  }

  return (
    <div className="mx-auto flex h-full w-full max-w-3xl flex-col">
      <div className="flex items-center justify-between px-4 pt-4 sm:px-6">
        <p className="text-sm text-stone-500 dark:text-stone-400">
          Asking about <span className="font-medium text-stone-800 dark:text-stone-200">{member.name}</span>’s records
        </p>
        <button
          onClick={() => setMsgs([])}
          className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm text-stone-600 transition hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800"
        >
          <SquarePen className="size-4" /> New chat
        </button>
      </div>

      <div ref={scroller} className="flex-1 space-y-8 overflow-y-auto px-4 py-6 sm:px-6">
        {msgs.length === 0 ? (
          <div className="flex h-full animate-fade-up flex-col items-center justify-center text-center">
            <span className="mb-4 grid size-14 place-items-center rounded-2xl bg-gradient-to-br from-teal-500 to-emerald-600 text-white shadow-lg shadow-teal-600/20">
              <Sparkles className="size-6" />
            </span>
            <h2 className="text-xl font-semibold text-stone-900 dark:text-stone-50">What would you like to know?</h2>
            <p className="mt-1 max-w-sm text-sm text-stone-500 dark:text-stone-400">
              I answer only from {member.name.split(' ')[0]}’s uploaded reports and show the page each answer came from.
            </p>
            <div className="mt-6 grid w-full max-w-lg gap-2 sm:grid-cols-2">
              {suggestions.map((s) => (
                <button
                  key={s}
                  onClick={() => send(s)}
                  className="rounded-xl border border-stone-200 bg-white px-4 py-3 text-left text-sm text-stone-700 transition hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-md dark:border-stone-800 dark:bg-stone-900 dark:text-stone-300 dark:hover:border-teal-700"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : (
          msgs.map((m) => <Message key={m.id} m={m} member={member} onOpen={onOpen} />)
        )}
      </div>

      <div className="px-4 pb-4 sm:px-6">
        {msgs.length > 0 && !busy && (
          <div className="-mx-1 mb-2 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none]">
            {suggestions.slice(0, 3).map((s) => (
              <button
                key={s}
                onClick={() => send(s)}
                className="shrink-0 rounded-full border border-stone-200 bg-white px-3 py-1 text-xs text-stone-600 transition hover:border-teal-300 hover:text-teal-800 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-400 dark:hover:text-teal-300"
              >
                {s}
              </button>
            ))}
          </div>
        )}
        <form
          onSubmit={(e) => {
            e.preventDefault()
            send(input)
          }}
          className="rounded-2xl border border-stone-200 bg-white p-2 shadow-sm transition focus-within:border-teal-400 focus-within:shadow-[0_0_0_4px_rgb(20_184_166/0.12)] dark:border-stone-800 dark:bg-stone-900 dark:focus-within:border-teal-600"
        >
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                send(input)
              }
            }}
            rows={1}
            placeholder="Ask about reports, labs or medicines…"
            className="block max-h-40 min-h-11 w-full resize-none bg-transparent px-2 py-2 text-[15px] text-stone-900 outline-none [field-sizing:content] placeholder:text-stone-400 dark:text-stone-100"
          />
          <div className="flex items-center gap-1">
            <button
              type="button"
              className="rounded-lg p-2 text-stone-500 transition hover:bg-stone-100 dark:hover:bg-stone-800"
              aria-label="Attach a report"
            >
              <Paperclip className="size-4" />
            </button>
            <button
              type="button"
              className="rounded-lg p-2 text-stone-500 transition hover:bg-stone-100 dark:hover:bg-stone-800"
              aria-label="Voice input"
            >
              <Mic className="size-4" />
            </button>
            <button
              type="submit"
              disabled={!input.trim() || busy}
              className="ml-auto grid size-9 place-items-center rounded-xl bg-teal-700 text-white shadow-sm transition hover:bg-teal-800 active:scale-95 disabled:bg-stone-200 disabled:text-stone-400 dark:disabled:bg-stone-800"
              aria-label="Send"
            >
              <ArrowUp className="size-4" strokeWidth={2.5} />
            </button>
          </div>
        </form>
        <p className="mt-2 text-center text-[11px] text-stone-400">
          Answers cite their source page. The assistant never diagnoses or suggests dose changes.
        </p>
      </div>
    </div>
  )
}
