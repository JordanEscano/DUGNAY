import { useState } from 'react'
import { Card, line, useAdmin } from './parts'

const roles = ['all', 'donor', 'requester', 'facility', 'admin']
const tone = { active: 'bg-green-50 text-green-800', pending: 'bg-amber-50 text-amber-800', suspended: 'bg-stone-100 text-muted' }

export default function AccountsPage() {
  const { accounts, search, post } = useAdmin()
  const [role, setRole] = useState('all')
  const rows = accounts.filter((a) => (role === 'all' || a.role === role) && a.full_name.toLowerCase().includes(search))
  const change = (a) => {
    const status = a.status === 'active' ? 'suspended' : 'active'
    if (window.confirm(`Set ${a.full_name} to ${status}?`)) post(`/admin/accounts/${a.id}`, { status })
  }
  return (
    <>
      <div className="flex flex-wrap gap-2">
        {roles.map((r) => <button key={r} aria-pressed={role === r} onClick={() => setRole(r)} className={`cursor-pointer rounded-full px-4 py-2 text-sm font-bold capitalize ${role === r ? 'bg-brand text-white' : 'bg-white'}`}>{r}</button>)}
      </div>
      <Card title="Accounts" side={<span className="text-sm text-muted">{rows.length} shown</span>}>
        {!rows.length && <p className="text-muted">No accounts match.</p>}
        {rows.map((a) => (
          <div key={a.id} className="flex flex-wrap items-center gap-3 py-3">
            <span className="grid size-11 place-items-center rounded-full bg-brand-soft font-bold text-brand">{a.full_name[0]}</span>
            <p className="min-w-0 flex-1"><b className="block">{a.full_name}</b><span className="text-sm text-muted capitalize">{a.role}</span></p>
            <span className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${tone[a.status]}`}>{a.status}</span>
            {a.role !== 'admin' && <button className={`${line} w-28`} onClick={() => change(a)}>{a.status === 'active' ? 'Suspend' : 'Activate'}</button>}
          </div>
        ))}
      </Card>
    </>
  )
}
