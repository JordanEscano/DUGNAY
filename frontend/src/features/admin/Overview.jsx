import { CalendarDays, Droplet, ShieldCheck, User } from 'lucide-react'
import { Link } from 'react-router'
import { Card, FacilityList, ReportList, RequestTable, statuses, useAdmin } from './parts'

export default function Overview() {
  const { accounts, requests, drives, waiting, search } = useAdmin()
  const count = (s) => requests.filter((r) => r.status === s).length
  const stats = [
    ['Registered donors', accounts.filter((a) => a.role === 'donor').length, User, 'bg-brand-soft text-brand'],
    ['Active requests', count('pending_review') + count('verified') + count('receiving_responses'), Droplet, 'bg-brand-soft text-brand'],
    ['Verified requests', count('verified') + count('receiving_responses'), ShieldCheck, 'bg-green-50 text-green-800'],
    ['Upcoming drives', drives, CalendarDays, 'bg-blue-50 text-blue-800'],
  ]
  return (
    <>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map(([label, value, Icon, tone]) => (
          <div key={label} className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:gap-4 rounded-3xl border border-brand/15 bg-white p-4">
            <span className={`grid size-12 shrink-0 place-items-center rounded-2xl ${tone}`}><Icon /></span>
            <p className="text-sm text-muted"><b className="block font-display text-4xl text-ink">{value.toLocaleString()}</b>{label}</p>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[2fr_1fr]">
        <div className="min-w-0 space-y-4">
          <Card title="Requests awaiting review" side={<Link to="/admin/review" className="font-bold text-brand">View all</Link>}>
            <RequestTable rows={waiting.filter((r) => r.facility_name.toLowerCase().includes(search)).slice(0, 4)} />
          </Card>
          <Card title="Requests by status" side={<span className="text-sm text-muted">{requests.length} total</span>}>
            <div className="mb-3 flex h-5 gap-0.5 overflow-hidden rounded-full">{statuses.map(([s, , c]) => <span key={s} style={{ flexGrow: count(s) }} className={c} />)}</div>
            <div className="grid grid-cols-2 gap-x-6 gap-y-2 lg:grid-cols-4">{statuses.map(([s, label, c]) => <p key={s} className="flex items-center gap-2 text-sm"><span className={`size-3 rounded ${c}`} />{label}<b className="ml-auto">{count(s)}</b></p>)}</div>
          </Card>
        </div>
        <div className="space-y-4">
          <Card title="Safety reports"><ReportList /></Card>
          <Card title="Facility approvals"><FacilityList /></Card>
        </div>
      </div>
    </>
  )
}
