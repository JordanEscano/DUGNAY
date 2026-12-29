import { useState } from 'react'
import { Flag } from 'lucide-react'
import { useOutletContext } from 'react-router'

export const useAdmin = () => useOutletContext()
export const day = (d) => new Date(d).toLocaleDateString('en-PH', { weekday: 'short', month: 'short', day: 'numeric' })
export const solid = 'cursor-pointer rounded-xl bg-brand px-4 py-2.5 text-sm font-bold text-white'
export const line = 'cursor-pointer rounded-xl border border-brand bg-white px-4 py-2.5 text-sm font-bold text-brand'
export const statuses = [['pending_review', 'Pending Review', 'bg-amber-600'], ['verified', 'Verified', 'bg-emerald-500'], ['receiving_responses', 'Receiving Responses', 'bg-blue-700'], ['fulfilled', 'Fulfilled', 'bg-green-800'], ['cancelled', 'Cancelled', 'bg-stone-400'], ['expired', 'Expired', 'bg-stone-600']]

export const Card = ({ title, side, children }) => (
  <section className="min-w-0 rounded-3xl border border-brand/15 bg-white p-5">
    <div className="mb-3 flex items-center justify-between"><h2 className="text-lg font-bold">{title}</h2>{side}</div>
    <div className="divide-y divide-brand/10">{children}</div>
  </section>
)

export function RequestTable({ rows }) {
  const { post } = useAdmin()
  if (!rows.length) return <p className="text-muted">Nothing waiting.</p>
  const set = (id, status) => post(`/requests/${id}/status`, { status })
  return (
    <div className="overflow-x-auto">
      <table className="block w-full text-left text-sm lg:table">
        <thead className="hidden text-xs text-muted uppercase lg:table-header-group"><tr><th className="pb-2">Request</th><th>Needed by</th><th>Submitted by</th><th>Status</th><th className="text-right">Action</th></tr></thead>
        <tbody className="block lg:table-row-group">
          {rows.map((r) => (
            <tr key={r.id} className="flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-brand/10 py-2 lg:table-row lg:py-0">
              <td className="w-full py-1 lg:w-auto lg:py-3"><div className="flex items-center gap-3"><span className="grid size-11 place-items-center rounded-full bg-brand font-display text-xl text-white">{r.blood_group}</span><p><b className="block">{r.bags} bag{r.bags > 1 && 's'}</b><span className="text-muted">{r.facility_name}</span></p></div></td>
              <td>{day(r.needed_by)}</td>
              <td>{r.requester?.role === 'facility' ? 'Facility representative' : 'Requester'}</td>
              <td><span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-bold whitespace-nowrap text-amber-800">Pending Review</span></td>
              <td className="w-full space-x-2 whitespace-nowrap lg:w-auto lg:text-right">
                <button className={solid} onClick={() => set(r.id, 'verified')}>Verify</button>
                <button className={line} onClick={() => window.confirm('Flag and cancel this request?') && set(r.id, 'cancelled')}>Flag</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function ReportList() {
  const { reports, post, name } = useAdmin()
  const [open, setOpen] = useState(null)
  if (!reports.length) return <p className="text-muted">No new reports.</p>
  return reports.map((r) => (
    <div key={r.id} className="py-3">
      <div className="flex items-center gap-3">
        <span className="grid size-11 place-items-center rounded-xl bg-brand-soft text-brand"><Flag size={18} /></span>
        <p className="min-w-0 flex-1"><b className="block">{r.target_type === 'request' ? 'Request reported' : `${name(r.target_id)} reported`}</b><span className="text-sm text-muted">{day(r.created_at)}</span></p>
        <button className={line} onClick={() => setOpen(open === r.id ? null : r.id)}>Review</button>
      </div>
      {open === r.id && (
        <div className="mt-3 space-y-2 rounded-2xl bg-brand-soft p-3">
          <p>{r.reason}</p>
          <button className={solid} onClick={() => window.confirm('Are you sure?') && post(r.target_type === 'request' ? `/requests/${r.target_id}/status` : `/admin/accounts/${r.target_id}`, { status: r.target_type === 'request' ? 'cancelled' : 'suspended' })}>{r.target_type === 'request' ? 'Cancel request' : 'Suspend account'}</button>{' '}
          <button className={line} onClick={() => post(`/admin/reports/${r.id}`, {})}>Resolve</button>
        </div>
      )}
    </div>
  ))
}

export function FacilityList() {
  const { pending, post } = useAdmin()
  const [open, setOpen] = useState(null)
  if (!pending.length) return <p className="text-muted">Nothing waiting.</p>
  return pending.map((a) => (
    <div key={a.id} className="py-3">
      <b className="block">{a.facilities?.name}</b>
      <p className="mb-2 text-sm text-muted">{a.full_name} · awaiting approval</p>
      <button className="cursor-pointer rounded-xl bg-green-800 px-4 py-2.5 text-sm font-bold text-white" onClick={() => post(`/admin/accounts/${a.id}`, { status: 'active' })}>Approve</button>{' '}
      <button className={line} onClick={() => setOpen(open === a.id ? null : a.id)}>View details</button>
      {open === a.id && <p className="mt-2 rounded-2xl bg-brand-soft p-3 text-sm">Representative: {a.full_name}<br />Facility: {a.facilities?.name}<br />Status: {a.status}</p>}
    </div>
  ))
}
