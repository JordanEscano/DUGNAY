import { Card, FacilityList, line, useAdmin } from './parts'

export default function FacilitiesPage() {
  const { accounts, search, post } = useAdmin()
  const others = accounts.filter((a) => a.role === 'facility' && a.status !== 'pending' && `${a.facilities?.name} ${a.full_name}`.toLowerCase().includes(search))
  return (
    <div className="grid items-start gap-4 xl:grid-cols-2">
      <Card title="Waiting for approval"><FacilityList /></Card>
      <Card title="Facility accounts">
        {!others.length && <p className="text-muted">No facility accounts yet.</p>}
        {others.map((a) => (
          <div key={a.id} className="flex items-center gap-3 py-3">
            <p className="flex-1"><b className="block">{a.facilities?.name}</b><span className="text-sm text-muted">{a.full_name} · {a.status}</span></p>
            <button className={line} onClick={() => window.confirm('Are you sure?') && post(`/admin/accounts/${a.id}`, { status: a.status === 'active' ? 'suspended' : 'active' })}>{a.status === 'active' ? 'Suspend' : 'Activate'}</button>
          </div>
        ))}
      </Card>
    </div>
  )
}
