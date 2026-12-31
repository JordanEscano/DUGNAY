import { useEffect, useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { api } from '../../lib/api'
import { driveQrHelp } from '../../lib/labels'
import { day, line, List, Panel, solid, Tabs, useTab } from './parts'

const fields = [['title', 'Title', 'text'], ['venue', 'Venue', 'text'], ['date', 'Date', 'date'], ['start', 'Start time', 'time'], ['end', 'End time', 'time']]

const tabs = [['upcoming', 'Upcoming'], ['past', 'Past']]
// Fills the form with a drive's current details, in the admin's own time zone
const values = (d) => d ? { title: d.title, venue: d.venue, date: new Date(d.starts_at).toLocaleDateString('en-CA'), start: new Date(d.starts_at).toTimeString().slice(0, 5), end: new Date(d.ends_at).toTimeString().slice(0, 5) } : {}

export default function DrivesPage() {
  const [tab, setTab] = useTab(tabs)
  const [drives, setDrives] = useState(null)
  const [id, setId] = useState(null)
  const [form, setForm] = useState(null) // 'new', the drive being edited, or nothing
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const load = () => api(tab === 'past' ? '/drives?past=1' : '/drives').then(setDrives).catch((e) => { setDrives([]); setMessage(e.message) })
  useEffect(() => { setDrives(null); setId(null); load() }, [tab])
  const open = drives?.find((d) => d.id === id)

  async function post(e) {
    e.preventDefault()
    const f = Object.fromEntries(new FormData(e.target))
    const at = (t) => new Date(`${f.date}T${t}`).toISOString()
    setBusy(true)
    setError('')
    try {
      await api(form === 'new' ? '/drives' : `/drives/${form.id}`, { title: f.title, venue: f.venue, starts_at: at(f.start), ends_at: at(f.end) })
      setForm(null)
      setMessage(form === 'new' ? '✓ Drive posted' : '✓ Drive updated')
      load()
    } catch (err) { setError(err.message) }
    setBusy(false)
  }

  async function remove() {
    if (!window.confirm(`Delete "${open.title}"? Its sign ups and check-ins are removed too.`)) return
    try {
      await api(`/drives/${open.id}/delete`, {})
      setId(null)
      setMessage('✓ Drive deleted')
      load()
    } catch (e) { setMessage(e.message); setId(null) }
  }

  return (
    <>
      <Tabs tabs={tabs} tab={tab} onChange={setTab} />
      <div className="flex flex-wrap items-center gap-3">
        <p role="status" className="flex-1 font-bold">{message}</p>
        <button type="button" className={solid} onClick={() => { setError(''); setMessage(''); setForm('new') }}>+ New drive</button>
      </div>
      {!drives ? <p>Loading…</p> : <List onOpen={setId} empty={`No ${tab} drives.`} rows={drives.map((d) => ({ id: d.id, badge: new Date(d.starts_at).getDate(), title: d.title, sub: `${day(d.starts_at)} · ${d.venue}`, tag: `${d.count} interested` }))} />}
      {open && (
        <Panel title={open.title} onClose={() => setId(null)} facts={[['Date', day(open.starts_at)], ['Venue', open.venue], ['Interested', open.count], ['Checked in', open.attended]]}>
          {open.can_manage && <button type="button" className={solid} onClick={() => { setError(''); setForm(open); setId(null) }}>Edit</button>}
          {open.can_manage && <button type="button" className={line} onClick={remove}>Delete</button>}
          {tab === 'upcoming' && open.code && <div className="w-full text-center"><QRCodeSVG value={`${location.origin}/checkin/${open.code}`} size={200} marginSize={2} className="mx-auto" /><p className="mt-2 text-sm text-muted">{driveQrHelp}</p></div>}
        </Panel>
      )}
      {form && (
        <Panel title={form === 'new' ? 'New donation drive' : 'Edit drive'} onClose={() => setForm(null)} facts={[]}>
          <form onSubmit={post} className="w-full space-y-3">
            {fields.map(([n, label, type]) => <label key={n} className="block text-sm font-bold">{label}<input name={n} type={type} required defaultValue={values(form === 'new' ? null : form)[n]} className="field mt-1 font-normal" /></label>)}
            {error && <p role="alert" className="font-bold text-brand">{error}</p>}
            <button className={solid} disabled={busy}>{busy ? 'Saving…' : form === 'new' ? 'Post drive' : 'Save changes'}</button>
          </form>
        </Panel>
      )}
    </>
  )
}
