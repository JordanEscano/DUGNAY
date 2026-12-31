import { useState } from 'react'
import { day, line, List, Panel, solid, statusName, Tabs, useAdmin, useTab } from './parts'

const groups = { pending: ['pending_review'], active: ['verified', 'receiving_responses'], history: ['fulfilled', 'cancelled', 'expired'] }

export default function ReviewPage() {
  const { requests, search, post, log = [] } = useAdmin()
  const tabs = [['pending', 'Pending'], ['active', 'Active'], ['history', 'History']].map(([k, label]) => [k, label, requests.filter((r) => groups[k].includes(r.status)).length])
  const [tab, setTab] = useTab(tabs)
  const [id, setId] = useState(null)
  const open = requests.find((r) => r.id === id)
  const rows = requests.filter((r) => groups[tab].includes(r.status) && r.facility_name.toLowerCase().includes(search))
    .map((r) => ({ id: r.id, badge: r.blood_group, title: r.facility_name, sub: `${r.bags} bag${r.bags > 1 ? 's' : ''} · needed ${day(r.needed_by)}`, tag: statusName(r.status) }))
  const set = (status, question) => {
    let reason
    if (status === 'cancelled') {
      reason = window.prompt(`${question} Type the reason.`)?.trim()
      if (!reason) return
    } else if (question && !window.confirm(question)) return
    post(`/requests/${open.id}/status`, { status, reason })
    setId(null)
  }
  const what = open && `the ${open.blood_group} request for ${open.facility_name}`
  return (
    <>
      <Tabs tabs={tabs} tab={tab} onChange={setTab} />
      <List rows={rows} onOpen={setId} empty="No requests here." />
      {open && (
        <Panel title={open.facility_name} onClose={() => setId(null)} facts={[['Blood group', open.blood_group], ['Bags', open.bags], ['Needed by', day(open.needed_by)], ['Submitted by', `${open.requester?.full_name ?? 'Unknown'} (${open.requester?.role === 'facility' ? 'facility' : 'requester'})`], ['Status', statusName(open.status)],
          ...(open.status === 'cancelled' ? [['Reason', log.find((x) => x.target_id === open.id && x.reason)?.reason ?? '—']] : []),
          ...(open.place_address ? [['Address', open.place_address]] : []),
          ...(open.donate_at ? [['Donation time', new Date(open.donate_at).toLocaleString('en-PH', { dateStyle: 'medium', timeStyle: 'short' })]] : []),
          ...(open.instructions ? [['Instructions', open.instructions]] : []),
          ['Responses', open.responders?.length ? open.responders.map((p) => <span key={p.name + p.status} className="block">{p.name} · {p.status.replaceAll('_', ' ')}</span>) : 'None yet']]}>
          {groups.pending.includes(open.status) && <button className={solid} onClick={() => set('verified')}>Verify</button>}
          {groups.active.includes(open.status) && <button className={solid} onClick={() => set('fulfilled', `Mark ${what} as fulfilled?`)}>Mark fulfilled</button>}
          {!groups.history.includes(open.status) && <button className={line} onClick={() => set('cancelled', `Reject ${what}? This cancels it.`)}>Reject</button>}
        </Panel>
      )}
    </>
  )
}
