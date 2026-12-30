import { useState } from 'react'
import { day, line, List, Panel, solid, useAdmin } from './parts'

export default function ReportsPage() {
  const { reports, requests, post, name } = useAdmin()
  const [id, setId] = useState(null)
  const open = reports.find((r) => r.id === id)
  const about = (r) => {
    if (r.target_type !== 'request') return name(r.target_id)
    const q = requests.find((x) => x.id === r.target_id)
    return q ? `${q.blood_group} request · ${q.facility_name}` : 'A blood request'
  }
  const act = () => {
    const isRequest = open.target_type === 'request'
    if (!window.confirm(`${isRequest ? 'Cancel' : 'Suspend'} ${about(open)}?`)) return
    post(isRequest ? `/requests/${open.target_id}/status` : `/admin/accounts/${open.target_id}`, { status: isRequest ? 'cancelled' : 'suspended' })
  }
  return (
    <>
      <List rows={reports.map((r) => ({ id: r.id, badge: '!', title: about(r), sub: r.reason, tag: day(r.created_at) }))} onOpen={setId} empty="No new reports." />
      {open && (
        <Panel title={about(open)} onClose={() => setId(null)} facts={[['Reported', open.target_type === 'request' ? 'Blood request' : 'Account'], ['Reason', open.reason], ['Date', day(open.created_at)]]}>
          <button className={solid} onClick={act}>{open.target_type === 'request' ? 'Cancel request' : 'Suspend account'}</button>
          <button className={line} onClick={() => { post(`/admin/reports/${open.id}`, {}); setId(null) }}>Mark resolved</button>
        </Panel>
      )}
    </>
  )
}
