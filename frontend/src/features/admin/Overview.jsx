import { ArrowRight, CalendarDays, CheckCircle2, Droplet, Flag, ShieldCheck, TrendingUp, User } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { Card, day, statuses, useAdmin } from './parts'

export default function Overview() {
  const { accounts, requests, reports, drives, waiting, pending, log = [] } = useAdmin()
  const [all, setAll] = useState(false)
  const count = (...s) => requests.filter((r) => s.includes(r.status)).length
  const todo = [['Requests to review', waiting.length, '/admin/review', Droplet], ['Facilities to approve', pending.length, '/admin/facilities', ShieldCheck], ['Safety reports', reports.length, '/admin/reports', Flag]]
  const closed = count('fulfilled', 'cancelled', 'expired')
  const stats = [
    ['Registered donors', accounts.filter((a) => a.role === 'donor').length, '/admin/accounts?tab=donor', User],
    ['Active requests', count('pending_review', 'verified', 'receiving_responses'), '/admin/review?tab=active', Droplet],
    ['Fulfilled rate', closed ? `${Math.round((count('fulfilled') / closed) * 100)}%` : '—', '/admin/review?tab=history', TrendingUp],
    ['Upcoming drives', drives, '/admin/drives', CalendarDays],
  ]
  const open = requests.filter((r) => ['pending_review', 'verified', 'receiving_responses'].includes(r.status))
  const bags = Object.entries(open.reduce((sum, r) => ({ ...sum, [r.blood_group]: (sum[r.blood_group] ?? 0) + r.bags }), {})).sort((a, b) => b[1] - a[1])
  return (
    <>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map(([label, value, to, Icon]) => (
          <Link key={label} to={to} className="rounded-3xl border border-brand/10 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
            <span className="mb-3 grid size-10 place-items-center rounded-xl bg-brand-soft text-brand"><Icon size={20} /></span>
            <b className="block font-display text-4xl leading-none">{value}</b><span className="text-sm text-muted">{label}</span>
          </Link>
        ))}
      </div>
      <div className="grid items-start gap-4 xl:grid-cols-[3fr_2fr]">
        <div className="space-y-4">
          <Card title="Needs your action">
            {todo.map(([label, n, to, Icon]) => (
              <Link key={label} to={to} className={`flex items-center gap-4 rounded-2xl p-4 font-bold ${n ? 'bg-brand text-white' : 'bg-brand-soft/60'}`}>
                {n ? <Icon /> : <CheckCircle2 className="text-green-800" />}
                <span className="flex-1">{label}<span className="block text-sm font-normal opacity-80">{n ? `${n} waiting` : 'All caught up'}</span></span>
                <ArrowRight size={18} />
              </Link>
            ))}
          </Card>
          <Card title="Requests by status" side={<span className="text-sm text-muted">{requests.length} total</span>}>
            <div className="flex h-3 gap-1 overflow-hidden rounded-full bg-brand-soft">{statuses.map(([s, , c]) => <span key={s} style={{ flexGrow: count(s) }} className={c} />)}</div>
            <div className="grid grid-cols-2 gap-2 text-sm lg:grid-cols-3">{statuses.map(([s, label, c]) => <p key={s} className="flex items-center gap-2"><span className={`size-2.5 rounded-full ${c}`} />{label}<b className="ml-auto">{count(s)}</b></p>)}</div>
          </Card>
        </div>
        <div className="space-y-4">
          <Card title="Blood needed now">
            {!bags.length && <p className="text-muted">No active requests.</p>}
            {bags.map(([group, n]) => (
              <div key={group} className="flex items-center gap-3 text-sm font-bold">
                <span className="w-9">{group}</span>
                <span className="h-3 flex-1 overflow-hidden rounded-full bg-brand-soft"><span className="block h-full rounded-full bg-brand" style={{ width: `${(n / bags[0][1]) * 100}%` }} /></span>
                <span className="w-14 text-right">{n} bag{n > 1 && 's'}</span>
              </div>
            ))}
          </Card>
          <Card title="Needed soonest" side={<Link to="/admin/review?tab=active" className="text-sm font-bold text-brand">View all</Link>}>
            {!open.length && <p className="text-muted">Nothing is waiting.</p>}
            {open.slice(0, 4).map((r) => (
              <p key={r.id} className="flex items-center gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-soft text-sm font-bold text-brand">{r.blood_group}</span><span className="min-w-0 flex-1"><b className="block truncate">{r.facility_name}</b><span className="text-sm text-muted">{day(r.needed_by)}</span></span></p>
            ))}
          </Card>
        </div>
      </div>
      <Card title="Activity log" side={log.length > 5 && <button type="button" onClick={() => setAll(!all)} className="cursor-pointer text-sm font-bold text-brand">{all ? 'Show less' : 'Show all'}</button>}>
        {!log.length && <p className="text-muted">No admin actions yet.</p>}
        {log.slice(0, all ? 200 : 5).map((x) => (
          <p key={x.id} className="border-b border-brand/10 pb-3 last:border-0 last:pb-0">
            <b>{x.admin}</b> · {x.action}: {x.target_name}
            <span className="block text-sm text-muted">{new Date(x.created_at).toLocaleString('en-PH', { dateStyle: 'medium', timeStyle: 'short' })}{x.reason && ` · Reason: ${x.reason}`}</span>
          </p>
        ))}
      </Card>
    </>
  )
}
