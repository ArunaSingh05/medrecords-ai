import {
  Bell,
  FileText,
  FlaskConical,
  HeartPulse,
  LayoutGrid,
  Lock,
  MessageSquareText,
  Moon,
  Pill,
  Plus,
  Search,
  Sun,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Navigate, NavLink, Route, Routes, useLocation, useNavigate, useParams, useSearchParams } from 'react-router'
import { ChatView } from './ChatView'
import { docs, memberPath, members, type Source, type View } from './data'
import { DocumentsView } from './DocumentsView'
import { LabsView } from './LabsView'
import { MedicationsView } from './MedicationsView'
import { OverviewView } from './OverviewView'
import { SourcePanel } from './SourcePanel'
import { Avatar } from './ui'

const nav: { id: View; label: string; icon: typeof LayoutGrid }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutGrid },
  { id: 'ask', label: 'Ask', icon: MessageSquareText },
  { id: 'labs', label: 'Lab trends', icon: FlaskConical },
  { id: 'meds', label: 'Medications', icon: Pill },
  { id: 'docs', label: 'Documents', icon: FileText },
]

/**
 * Mounted at /me/* (signed-in person) and /family/:memberId/* (other members). URL shape:
 *   /me/overview · /me/ask · /me/labs/:test? · /me/meds · /me/docs · /family/2/labs …
 *   ?doc=d5&page=1 opens the source panel on any screen (the highlight quote rides in history state,
 *   so record text never lands in the URL).
 */
export function AppShell() {
  const { memberId = 'me', '*': rest = '' } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const [params, setParams] = useSearchParams()
  const [dark, setDark] = useState(() => matchMedia('(prefers-color-scheme: dark)').matches)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
  }, [dark])

  const docId = params.get('doc')
  const pageNo = Number(params.get('page')) || 1
  const quote: string = location.state?.quote ?? ''
  // Memoised so SourcePanel sees a stable object while the URL is unchanged.
  const source = useMemo<Source | null>(
    () => (docId && docs.some((d) => d.id === docId) ? { docId, page: pageNo, quote } : null),
    [docId, pageNo, quote],
  )

  const member = members.find((m) => m.id === memberId)
  // Unknown member, or /family/me (the signed-in person only lives at /me).
  if (!member || (member.id === 'me' && location.pathname.startsWith('/family/')))
    return <Navigate to="/me/overview" replace />

  const view = (rest.split('/')[0] || 'overview') as View
  const base = memberPath(member.id)
  const go = (v: View) => navigate(`${base}/${v}`, { viewTransition: true })
  const pickMember = (id: string) => navigate(`${memberPath(id)}/${view}`, { viewTransition: true })
  const setSource = (s: Source) => setParams({ doc: s.docId, page: String(s.page) }, { state: { quote: s.quote } })
  const close = () =>
    setParams(
      (p) => {
        p.delete('doc')
        p.delete('page')
        return p
      },
      { replace: true },
    )

  const ThemeBtn = (
    <button
      onClick={() => setDark(!dark)}
      className="rounded-xl p-2 text-stone-500 transition hover:bg-stone-100 hover:text-stone-800 dark:hover:bg-stone-800 dark:hover:text-stone-100"
      aria-label="Toggle dark mode"
    >
      {dark ? <Sun className="size-[18px]" /> : <Moon className="size-[18px]" />}
    </button>
  )

  const page = (
    <Routes>
      <Route index element={<Navigate to="overview" replace />} />
      <Route path="overview" element={<OverviewView member={member} go={go} onOpen={setSource} />} />
      <Route path="ask" element={<ChatView key={member.id} member={member} onOpen={setSource} />} />
      <Route path="labs/:test?" element={<LabsView key={member.id} member={member} onOpen={setSource} />} />
      <Route path="meds" element={<MedicationsView member={member} onOpen={setSource} />} />
      <Route path="docs" element={<DocumentsView member={member} onOpen={setSource} />} />
      <Route path="*" element={<Navigate to="overview" replace />} />
    </Routes>
  )

  return (
    <div className="flex h-dvh bg-stone-50 text-stone-700 antialiased dark:bg-stone-950 dark:text-stone-300">
      {/* desktop sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-stone-200/80 bg-white/60 p-4 backdrop-blur lg:flex dark:border-stone-800 dark:bg-stone-900/40">
        <div className="mb-8 flex items-center gap-2.5 px-2">
          <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-teal-600 to-emerald-600 text-white shadow-md shadow-teal-600/25">
            <HeartPulse className="size-5" />
          </span>
          <span className="text-[17px] font-semibold tracking-tight text-stone-900 dark:text-white">MedRecords</span>
        </div>

        <nav className="space-y-1">
          {nav.map(({ id, label, icon: Icon }) => (
            <NavLink
              key={id}
              to={`${base}/${id}`}
              viewTransition
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition ${
                view === id
                  ? 'bg-stone-900 text-white shadow-sm dark:bg-white dark:text-stone-900'
                  : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900 dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-stone-100'
              }`}
            >
              <Icon className="size-[18px]" />
              {label}
            </NavLink>
          ))}
        </nav>

        <p className="mt-8 mb-2 px-3 text-xs font-medium uppercase tracking-wider text-stone-400">Family</p>
        <div className="space-y-1">
          {members.map((m) => (
            <button
              key={m.id}
              onClick={() => pickMember(m.id)}
              className={`flex w-full items-center gap-3 rounded-xl px-2 py-1.5 text-left transition ${
                m.id === memberId
                  ? 'bg-teal-50 ring-1 ring-teal-200 dark:bg-teal-500/10 dark:ring-teal-800'
                  : 'hover:bg-stone-100 dark:hover:bg-stone-800'
              }`}
            >
              <Avatar m={m} size="sm" />
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium text-stone-800 dark:text-stone-200">{m.name}</span>
                <span className="block text-xs text-stone-500">
                  {m.relation} · {m.age}
                </span>
              </span>
            </button>
          ))}
          <button className="flex w-full items-center gap-3 rounded-xl px-2 py-1.5 text-sm text-stone-500 transition hover:bg-stone-100 dark:hover:bg-stone-800">
            <span className="grid size-7 place-items-center rounded-full border border-dashed border-stone-300 dark:border-stone-600">
              <Plus className="size-3.5" />
            </span>
            Add member
          </button>
        </div>

        <div className="mt-auto rounded-2xl bg-stone-100 p-3 text-xs text-stone-500 dark:bg-stone-800/60 dark:text-stone-400">
          <p className="mb-1 flex items-center gap-1.5 font-medium text-stone-700 dark:text-stone-200">
            <Lock className="size-3.5" /> Private by design
          </p>
          Synthetic data only. The assistant reads records through read-only tools and never diagnoses.
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* top bar */}
        <header className="flex h-16 shrink-0 items-center gap-3 border-b border-stone-200/80 bg-white/70 px-4 backdrop-blur sm:px-6 dark:border-stone-800 dark:bg-stone-900/40">
          <span className="grid size-8 place-items-center rounded-lg bg-gradient-to-br from-teal-600 to-emerald-600 text-white lg:hidden">
            <HeartPulse className="size-4" />
          </span>
          <button className="hidden h-10 max-w-md flex-1 items-center gap-2 rounded-xl border border-stone-200 bg-stone-50 px-3 text-sm text-stone-400 transition hover:border-stone-300 sm:flex dark:border-stone-800 dark:bg-stone-900">
            <Search className="size-4" />
            Search reports, tests, medicines…
            <kbd className="ml-auto rounded-md border border-stone-200 bg-white px-1.5 font-sans text-[11px] text-stone-500 dark:border-stone-700 dark:bg-stone-800">
              Ctrl K
            </kbd>
          </button>
          <div className="ml-auto flex items-center gap-1">
            {/* mobile member switcher */}
            <div className="mr-1 flex gap-1.5 lg:hidden">
              {members.map((m) => (
                <button
                  key={m.id}
                  onClick={() => pickMember(m.id)}
                  aria-label={`Show ${m.name}`}
                  aria-pressed={m.id === memberId}
                  className={`rounded-full transition ${m.id === memberId ? 'ring-2 ring-teal-500 ring-offset-1 ring-offset-white dark:ring-offset-stone-900' : 'opacity-60'}`}
                >
                  <Avatar m={m} size="sm" ring />
                </button>
              ))}
            </div>
            <button
              className="relative rounded-xl p-2 text-stone-500 transition hover:bg-stone-100 hover:text-stone-800 dark:hover:bg-stone-800 dark:hover:text-stone-100"
              aria-label="Notifications"
            >
              <Bell className="size-[18px]" />
              <span className="absolute top-2 right-2 size-2 rounded-full bg-amber-500 ring-2 ring-white dark:ring-stone-900" />
            </button>
            {ThemeBtn}
          </div>
        </header>

        <main className="min-h-0 flex-1 overflow-y-auto [view-transition-name:main]">
          {view === 'ask' ? page : <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">{page}</div>}
        </main>

        {/* mobile bottom nav */}
        <nav className="grid shrink-0 grid-cols-5 border-t border-stone-200 bg-white/90 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden dark:border-stone-800 dark:bg-stone-900/90">
          {nav.map(({ id, label, icon: Icon }) => (
            <NavLink
              key={id}
              to={`${base}/${id}`}
              viewTransition
              className={`flex flex-col items-center gap-0.5 py-2.5 text-[11px] font-medium transition ${view === id ? 'text-teal-700 dark:text-teal-400' : 'text-stone-500'}`}
            >
              <span
                className={`grid h-7 w-12 place-items-center rounded-full transition ${view === id ? 'bg-teal-50 dark:bg-teal-500/15' : ''}`}
              >
                <Icon className="size-[18px]" />
              </span>
              {label.split(' ')[0]}
            </NavLink>
          ))}
        </nav>
      </div>

      <SourcePanel src={source} onClose={close} />
    </div>
  )
}
