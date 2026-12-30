import { ChevronRight, Inbox, X } from 'lucide-react'
import { useEffect } from 'react'
import { useOutletContext, useSearchParams } from 'react-router'

export const useAdmin = () => useOutletContext()
export const day = (d) => new Date(d).toLocaleDateString('en-PH', { weekday: 'short', month: 'short', day: 'numeric' })
export const solid = 'cursor-pointer rounded-xl bg-brand px-4 py-2.5 text-sm font-bold text-white'
export const line = 'cursor-pointer rounded-xl border border-brand bg-white px-4 py-2.5 text-sm font-bold text-brand'
export const statuses = [['pending_review', 'Pending Review', 'bg-amber-600'], ['verified', 'Verified', 'bg-emerald-500'], ['receiving_responses', 'Receiving Responses', 'bg-blue-700'], ['fulfilled', 'Fulfilled', 'bg-green-800'], ['cancelled', 'Cancelled', 'bg-stone-400'], ['expired', 'Expired', 'bg-stone-600']]
export const statusName = (s) => statuses.find(([key]) => key === s)?.[1] ?? s

export const Card = ({ title, side, children }) => (
  <section className="rounded-3xl border border-brand/10 bg-white p-5 shadow-sm">
    <div className="mb-4 flex items-center justify-between gap-2"><h2 className="text-lg font-bold">{title}</h2>{side}</div>
    <div className="space-y-3">{children}</div>
  </section>
)

// Status colors, so a list can be read at a glance
const tone = (t = '') => /active|verified|fulfilled/i.test(t) ? 'bg-green-50 text-green-800'
  : /pending|check|receiving/i.test(t) ? 'bg-amber-50 text-amber-800'
    : /suspended|cancelled|expired/i.test(t) ? 'bg-stone-100 text-stone-600' : 'bg-brand-soft text-brand'

// The chosen tab is kept in the address (?tab=), so other pages can link straight to it
export function useTab(tabs) {
  const [params, setParams] = useSearchParams()
  const tab = tabs.some(([key]) => key === params.get('tab')) ? params.get('tab') : tabs[0][0]
  return [tab, (key) => setParams({ tab: key }, { replace: true })]
}

export const Tabs = ({ tabs, tab, onChange }) => (
  <div className="flex w-fit max-w-full gap-1 overflow-x-auto rounded-full border border-brand/10 bg-white p-1 shadow-sm">
    {tabs.map(([key, label, count]) => (
      <button key={key} type="button" aria-pressed={tab === key} onClick={() => onChange(key)} className={`flex shrink-0 cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-sm font-bold transition ${tab === key ? 'bg-brand text-white' : 'text-muted hover:bg-brand-soft'}`}>
        {label}{count != null && <span className={`rounded-full px-2 text-xs ${tab === key ? 'bg-white/20' : 'bg-brand-soft'}`}>{count}</span>}
      </button>
    ))}
  </div>
)

// Rows are cards, so they work on phones and large screens
export const List = ({ rows, empty, onOpen }) => rows.length ? (
  <div className="grid gap-3 xl:grid-cols-2">
    {rows.map((r) => (
      <button key={r.id} type="button" onClick={() => onOpen(r.id)} className="group flex cursor-pointer items-center gap-4 rounded-2xl border border-brand/10 bg-white p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-md">
        <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-brand-soft font-bold text-brand">{r.badge}</span>
        <span className="min-w-0 flex-1">
          <b className="block truncate">{r.title}</b>
          <span className="block truncate text-sm text-muted first-letter:uppercase">{r.sub}</span>
          {r.tag && <span className={`mt-1.5 inline-block rounded-full px-2.5 py-0.5 text-xs font-bold first-letter:uppercase ${tone(r.tag)}`}>{r.tag}</span>}
        </span>
        <ChevronRight size={18} className="shrink-0 text-muted group-hover:text-brand" />
      </button>
    ))}
  </div>
) : (
  <div className="grid justify-items-center gap-2 rounded-3xl border border-dashed border-brand/30 bg-white/60 p-10 text-center text-muted">
    <span className="grid size-14 place-items-center rounded-full bg-brand-soft text-brand"><Inbox /></span>{empty}
  </div>
)

// Details slide in from the side, or up from the bottom on phones
export function Panel({ title, facts, onClose, children }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])
  return (
    <>
      <button type="button" aria-label="Close details" onClick={onClose} className="fixed inset-0 z-[1100] bg-black/40 backdrop-blur-[2px]" />
      <aside role="dialog" aria-label={title} className="fixed inset-x-0 bottom-0 z-[1101] flex max-h-[85dvh] flex-col rounded-t-3xl bg-white shadow-2xl md:inset-y-0 md:left-auto md:max-h-none md:w-[26rem] md:rounded-l-3xl md:rounded-r-none">
        <div className="flex items-start gap-3 border-b border-brand/10 p-5">
          <h2 className="min-w-0 flex-1 text-xl font-bold break-words">{title}</h2>
          <button type="button" aria-label="Close" onClick={onClose} className="grid size-9 cursor-pointer place-items-center rounded-full bg-brand-soft text-brand"><X size={18} /></button>
        </div>
        <div className="flex-1 overflow-y-auto p-5">
          {facts.length > 0 && <dl className="divide-y divide-brand/10 rounded-2xl border border-brand/10 px-4">{facts.map(([k, v]) => <div key={k} className="flex justify-between gap-4 py-3"><dt className="text-sm text-muted">{k}</dt><dd className="min-w-0 text-right font-bold break-words">{v}</dd></div>)}</dl>}
          <div className="mt-4 flex flex-wrap gap-2">{children}</div>
        </div>
      </aside>
    </>
  )
}
