import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { api } from '../../lib/api'

const card = 'rounded-3xl border border-brand/15 bg-white p-5'
const small = 'cursor-pointer rounded-xl border border-brand px-3 py-2 text-sm font-bold text-brand'
const statuses = ['pending_review', 'verified', 'receiving_responses', 'fulfilled', 'cancelled', 'expired']

export default function AdminPage() {
  const [data, setData] = useState(null)
  const [search, setSearch] = useState('')
  const [error, setError] = useState('')
  const load = () => api('/admin').then(setData).catch((e) => setError(e.message))
  useEffect(() => { load() }, [])
  if (!data) return <p className="p-6">{error || 'Loading…'}</p>

  const { accounts, requests, reports, drives } = data
  const count = (s) => requests.filter((r) => r.status === s).length
  const name = (id) => accounts.find((a) => a.id === id)?.full_name ?? 'Unknown'
  const post = (path, body) => api(path, body).then(load).catch((e) => setError(e.message))
  const setStatus = (id, status) => post(`/admin/accounts/${id}`, { status })
  const stats = [
    ['Registered donors', accounts.filter((a) => a.role === 'donor').length],
    ['Active requests', count('pending_review') + count('verified') + count('receiving_responses')],
    ['Verified requests', count('verified') + count('receiving_responses')],
    ['Upcoming drives', drives],
  ]
  const pending = accounts.filter((a) => a.role === 'facility' && a.status === 'pending')

  return (
    <div className="md:flex">
      <nav className="flex gap-1 overflow-x-auto bg-ink p-3 text-sm font-bold whitespace-nowrap text-white md:sticky md:top-0 md:h-screen md:w-60 md:flex-col">
        <p className="hidden p-3 font-display text-3xl tracking-widest md:block">DUGNAY<span className="block text-sm">ADMINISTRATOR</span></p>
        {[['overview', 'Overview'], ['review', 'Request review'], ['accounts', 'Accounts'], ['facilities', 'Facilities'], ['reports', 'Safety reports']].map(([to, label]) => (
          <a key={to} href={`#${to}`} className="rounded-xl p-3 hover:bg-white/10">{label}</a>
        ))}
        <Link to="/drives" className="rounded-xl p-3 hover:bg-white/10">Donation drives</Link>
        <Link to="/map" className="rounded-xl border border-white/30 p-3 md:mt-auto">‹ Back to the map</Link>
      </nav>
      <div className="mx-auto min-w-0 max-w-4xl flex-1 space-y-4 p-4">
      <h1 id="overview" className="font-display text-4xl uppercase">Overview</h1>
      {error && <p role="alert" className="text-brand">{error}</p>}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {stats.map(([label, value]) => (
          <p key={label} className={card}><b className="block font-display text-4xl">{value}</b>{label}</p>
        ))}
      </div>
      <section id="review" className={`${card} overflow-x-auto`}>
        <h2 className="mb-2 text-lg font-bold">Requests awaiting review</h2>
        {count('pending_review') === 0 ? <p className="text-muted">Nothing waiting.</p> : (
          <table className="w-full text-left text-sm">
            <thead className="text-muted uppercase"><tr><th>Request</th><th>Needed by</th><th>Submitted by</th><th>Action</th></tr></thead>
            <tbody>
              {requests.filter((r) => r.status === 'pending_review').map((r) => (
                <tr key={r.id} className="border-t border-brand/10">
                  <td className="py-3 pr-2"><Link to={`/requests/${r.id}`}><b>{r.blood_group}, bags: {r.bags}</b><br />{r.facility_name}</Link></td>
                  <td>{new Date(r.needed_by).toLocaleDateString('en-PH', { weekday: 'short', month: 'short', day: 'numeric' })}</td>
                  <td className="capitalize">{r.requester?.role}</td>
                  <td className="space-x-2 whitespace-nowrap">
                    <button className="cursor-pointer rounded-xl bg-brand px-3 py-2 font-bold text-white" onClick={() => post(`/requests/${r.id}/status`, { status: 'verified' })}>Verify</button>
                    <button className={small} onClick={() => window.confirm('Flag and cancel this request?') && post(`/requests/${r.id}/status`, { status: 'cancelled' })}>Flag</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
      <section className={card}>
        <h2 className="mb-2 text-lg font-bold">Requests by status</h2>
        <div className="mb-3 flex h-5 overflow-hidden rounded-full bg-stone-100">
          {statuses.map((s, i) => <span key={s} style={{ flexGrow: count(s) }} className={['bg-amber-600', 'bg-emerald-500', 'bg-blue-700', 'bg-green-800', 'bg-stone-400', 'bg-stone-600'][i]} />)}
        </div>
        {statuses.map((s) => <p key={s} className="flex justify-between capitalize"><span>{s.replaceAll('_', ' ')}</span><b>{count(s)}</b></p>)}
        <Link to="/requests" className="mt-2 block font-bold text-brand">Review requests →</Link>
      </section>
      <section className={`${card} space-y-2`}>
        <h2 id="facilities" className="scroll-mt-4 text-lg font-bold">Facility approvals</h2>
        {pending.length === 0 && <p className="text-muted">Nothing waiting.</p>}
        {pending.map((a) => (
          <div key={a.id} className="flex items-center gap-2">
            <p className="flex-1"><b className="block">{a.facilities?.name}</b>{a.full_name}</p>
            <button className={small} onClick={() => setStatus(a.id, 'active')}>Approve</button>
          </div>
        ))}
      </section>
      <section className={`${card} space-y-2`}>
        <h2 id="reports" className="scroll-mt-4 text-lg font-bold">Safety reports</h2>
        {reports.length === 0 && <p className="text-muted">No new reports.</p>}
        {reports.map((r) => (
          <div key={r.id} className="flex items-center gap-2">
            <p className="flex-1"><b className="block">{r.target_type === 'request' ? <Link to={`/requests/${r.target_id}`}>Blood request</Link> : name(r.target_id)}</b>{r.reason}</p>
            <button className={small} onClick={() => (r.target_type === 'request' ? post(`/requests/${r.target_id}/status`, { status: 'cancelled' }) : setStatus(r.target_id, 'suspended'))}>
              {r.target_type === 'request' ? 'Cancel request' : 'Suspend'}
            </button>
            <button className={small} onClick={() => post(`/admin/reports/${r.id}`, {})}>Resolve</button>
          </div>
        ))}
      </section>
      <section className={`${card} space-y-2`}>
        <h2 id="accounts" className="scroll-mt-4 text-lg font-bold">Accounts</h2>
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search accounts" aria-label="Search accounts" className="field" />
        {accounts.filter((a) => a.full_name.toLowerCase().includes(search.toLowerCase())).map((a) => (
          <div key={a.id} className="flex items-center gap-2">
            <p className="flex-1"><b className="block">{a.full_name}</b><span className="text-sm text-muted">{a.role}, {a.status}</span></p>
            {a.role !== 'admin' && (
              <button className={small} onClick={() => setStatus(a.id, a.status === 'active' ? 'suspended' : 'active')}>
                {a.status === 'active' ? 'Suspend' : 'Activate'}
              </button>
            )}
          </div>
        ))}
      </section>
      </div>
    </div>
  )
}
