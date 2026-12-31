import { useState } from 'react'
import { day, line, List, Panel, solid, Tabs, useAdmin, useTab } from './parts'

export default function ReportsPage() {
  const { reports, resolved = [], requests, post, name } = useAdmin()
  const tabs = [['new', 'New', reports.length], ['resolved', 'Resolved', resolved.length]]
  const [tab, setTab] = useTab(tabs)
  const [id, setId] = useState(null)
  const shown = tab === 'new' ? reports : resolved
  const open = shown.find((r) => r.id === id)
  const about = (r) => {
    if (r.target_type !== 'request') return name(r.target_id)
    const q = requests.find((x) => x.id === r.target_id)
    return q ? `${q.blood_group} request · ${q.facility_name}` : 'A blood request'
  }
  const act = () => {
    const isRequest = open.target_type === 'request'
    const reason = window.prompt(`Why are you ${isRequest ? 'cancelling' : 'suspending'} ${about(open)}?`, open.reason)?.trim()
    if (!reason) return
    post(isRequest ? `/requests/${open.target_id}/status` : `/admin/accounts/${open.target_id}`, { status: isRequest ? 'cancelled' : 'suspended', reason })
  }
  return (
    <>
      <Tabs tabs={tabs} tab={tab} onChange={setTab} />
      <List rows={shown.map((r) => ({ id: r.id, badge: '!', title: about(r), sub: r.reason, tag: day(r.created_at) }))} onOpen={setId} empty={tab === 'new' ? 'No new reports.' : 'No resolved reports.'} />
      {open && (
        <Panel title={about(open)} onClose={() => setId(null)} facts={[['Reported', open.target_type === 'request' ? 'Blood request' : 'Account'], ['Reported by', open.reporter ?? 'Unknown'], ['Reason', open.reason], ['Date', day(open.created_at)]]}>
          {tab === 'new' && <button className={solid} onClick={act}>{open.target_type === 'request' ? 'Cancel request' : 'Suspend account'}</button>}
          {tab === 'new' && <button className={line} onClick={() => { post(`/admin/reports/${open.id}`, {}); setId(null) }}>Mark resolved</button>}
        </Panel>
      )}
    </>
  )
}
