import { ArrowDown, ArrowUp, Check, FileText } from 'lucide-react'
import type { ReactNode } from 'react'
import type { Member, Source } from './data'

export function Avatar({ m, size = 'md', ring }: { m: Member; size?: 'sm' | 'md' | 'lg'; ring?: boolean }) {
  const s = { sm: 'size-7 text-[11px]', md: 'size-9 text-xs', lg: 'size-12 text-base' }[size]
  const initials = m.name
    .split(' ')
    .map((p) => p[0])
    .join('')
  return (
    <span
      className={`${s} ${m.tint} inline-grid shrink-0 place-items-center rounded-full font-semibold text-white ${
        ring ? 'ring-2 ring-white dark:ring-stone-900' : ''
      }`}
      aria-hidden
    >
      {initials}
    </span>
  )
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`rounded-2xl border border-stone-200/80 bg-white shadow-[0_1px_2px_rgb(0_0_0/0.04)] dark:border-stone-800 dark:bg-stone-900 ${className}`}
    >
      {children}
    </div>
  )
}

const statusStyle = {
  ok: {
    label: 'In range',
    icon: Check,
    cls: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300',
  },
  high: {
    label: 'Above range',
    icon: ArrowUp,
    cls: 'bg-amber-50 text-amber-800 dark:bg-amber-500/10 dark:text-amber-300',
  },
  low: { label: 'Below range', icon: ArrowDown, cls: 'bg-sky-50 text-sky-800 dark:bg-sky-500/10 dark:text-sky-300' },
}

// Status always ships with icon + label, never colour alone.
export function StatusBadge({ s }: { s: 'ok' | 'high' | 'low' }) {
  const { label, icon: Icon, cls } = statusStyle[s]
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${cls}`}>
      <Icon className="size-3" strokeWidth={2.5} />
      {label}
    </span>
  )
}

export function SourceChip({ src, onOpen, label }: { src: Source; onOpen: (s: Source) => void; label?: string }) {
  return (
    <button
      type="button"
      onClick={() => onOpen(src)}
      className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs font-medium text-teal-700 transition hover:bg-teal-50 focus-visible:outline-2 focus-visible:outline-teal-600 dark:text-teal-300 dark:hover:bg-teal-500/10"
    >
      <FileText className="size-3.5" />
      {label ?? `Page ${src.page}`}
    </button>
  )
}

export function PageHeader({ title, sub, action }: { title: string; sub?: string; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-stone-900 sm:text-[28px] dark:text-stone-50">
          {title}
        </h1>
        {sub && <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">{sub}</p>}
      </div>
      {action}
    </div>
  )
}

export function Empty({ icon: Icon, title, sub }: { icon: typeof FileText; title: string; sub: string }) {
  return (
    <div className="grid place-items-center rounded-2xl border border-dashed border-stone-300 px-6 py-16 text-center dark:border-stone-700">
      <span className="mb-3 grid size-12 place-items-center rounded-2xl bg-stone-100 text-stone-500 dark:bg-stone-800 dark:text-stone-400">
        <Icon className="size-6" />
      </span>
      <p className="font-medium text-stone-800 dark:text-stone-200">{title}</p>
      <p className="mt-1 max-w-xs text-sm text-stone-500 dark:text-stone-400">{sub}</p>
    </div>
  )
}

export function Segmented<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T
  options: { value: T; label: string }[]
  onChange: (v: T) => void
}) {
  return (
    <div className="inline-flex rounded-xl bg-stone-100 p-1 dark:bg-stone-800" role="tablist">
      {options.map((o) => (
        <button
          key={o.value}
          role="tab"
          aria-selected={o.value === value}
          onClick={() => onChange(o.value)}
          className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
            o.value === value
              ? 'bg-white text-stone-900 shadow-sm dark:bg-stone-700 dark:text-white'
              : 'text-stone-500 hover:text-stone-800 dark:text-stone-400 dark:hover:text-stone-200'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}
