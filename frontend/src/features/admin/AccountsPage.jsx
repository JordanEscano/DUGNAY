import { useState } from 'react'
import { List, Panel, solid, Tabs, useAdmin, useTab } from './parts'

const tabs = [['all', 'All'], ['donor', 'Donors'], ['requester', 'Requesters'], ['facility', 'Facilities'], ['admin', 'Admins']]

export default function AccountsPage() {
  const { accounts, search, post, log = [] } = useAdmin()
  const [tab, setTab] = useTab(tabs)
  const [status, setStatus] = useState('')
  const [byName, setByName] = useState(false)
  const [id, setId] = useState(null)
  const open = accounts.find((a) => a.id === id)
  const found = accounts.filter((a) => (tab === 'all' || a.role === tab) && (!status || a.status === status) && `${a.full_name} ${a.email ?? ''}`.toLowerCase().includes(search))
  if (byName) found.sort((a, b) => a.full_name.localeCompare(b.full_name))
  const change = () => {
    const next = open.status === 'active' ? 'suspended' : 'active'
    if (next === 'active') {
      if (window.confirm(`Activate ${open.full_name}?`)) post(`/admin/accounts/${open.id}`, { status: next })
      return
    }
    const reason = window.prompt(`Why are you suspending ${open.full_name}?`)?.trim()
    if (reason) post(`/admin/accounts/${open.id}`, { status: next, reason })
  }
  return (
    <>
      <Tabs tabs={tabs} tab={tab} onChange={setTab} />
      <div className="flex flex-wrap gap-2">
        <select aria-label="Status" value={status} onChange={(e) => setStatus(e.target.value)} className="field !w-auto"><option value="">Any status</option><option value="active">Active</option><option value="pending">Pending</option><option value="suspended">Suspended</option></select>
        <select aria-label="Sort" value={byName ? 'name' : 'new'} onChange={(e) => setByName(e.target.value === 'name')} className="field !w-auto"><option value="new">Newest first</option><option value="name">Name A to Z</option></select>
      </div>
      <List rows={found.map((a) => ({ id: a.id, badge: a.full_name[0], title: a.full_name, sub: a.role, tag: a.status }))} onOpen={setId} empty="No accounts match." />
      {open && (
        <Panel title={open.full_name} onClose={() => setId(null)} facts={[['Email', open.email ?? '—'], ['Role', open.role], ['Status', open.status], ['Joined', open.created_at ? new Date(open.created_at).toLocaleDateString('en-PH', { dateStyle: 'medium' }) : '—'], ...(open.facilities ? [['Facility', open.facilities.name]] : []), ...(open.status === 'suspended' ? [['Reason', log.find((x) => x.target_id === open.id && x.reason)?.reason ?? '—']] : [])]}>
          {open.role !== 'admin' && <button className={solid} onClick={change}>{open.status === 'active' ? 'Suspend account' : 'Activate account'}</button>}
        </Panel>
      )}
    </>
  )
}
