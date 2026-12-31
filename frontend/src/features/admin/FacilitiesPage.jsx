import { useState } from 'react'
import { line, List, Panel, solid, Tabs, useAdmin, useTab } from './parts'

export default function FacilitiesPage() {
  const { accounts, search, post } = useAdmin()
  const all = accounts.filter((a) => a.role === 'facility')
  const tabs = [['pending', 'Waiting'], ['active', 'Approved'], ['suspended', 'Suspended']].map(([k, label]) => [k, label, all.filter((a) => a.status === k).length])
  const [tab, setTab] = useTab(tabs)
  const [id, setId] = useState(null)
  const open = all.find((a) => a.id === id)
  const rows = all.filter((a) => a.status === tab && `${a.facilities?.name} ${a.full_name}`.toLowerCase().includes(search))
    .map((a) => ({ id: a.id, badge: (a.facilities?.name ?? '?')[0].toUpperCase(), title: a.facilities?.name, sub: a.full_name, tag: a.facilities?.name?.includes('@') ? 'Check name' : null }))
  const set = (status, question) => {
    let reason
    if (status === 'suspended') {
      reason = window.prompt(`${question} Type the reason.`)?.trim()
      if (!reason) return
    } else if (question && !window.confirm(question)) return
    post(`/admin/accounts/${open.id}`, { status, reason })
    setId(null)
  }
  const who = open && (open.facilities?.name ?? open.full_name)
  return (
    <>
      <Tabs tabs={tabs} tab={tab} onChange={setTab} />
      <List rows={rows} onOpen={setId} empty="No facilities here." />
      {open && (
        <Panel title={who} onClose={() => setId(null)} facts={[['Representative', open.full_name], ['Status', open.status], ...(who.includes('@') ? [['Warning', 'The facility name looks like an email address']] : [])]}>
          {open.status !== 'active' && <button className={solid} onClick={() => set('active', `Approve ${who}?`)}>Approve</button>}
          {open.status !== 'suspended' && <button className={line} onClick={() => set('suspended', `${open.status === 'pending' ? 'Reject' : 'Suspend'} ${who}?`)}>{open.status === 'pending' ? 'Reject' : 'Suspend'}</button>}
        </Panel>
      )}
    </>
  )
}
