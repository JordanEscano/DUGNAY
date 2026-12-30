import { useEffect, useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { api } from '../../lib/api'
import { driveQrHelp } from '../../lib/labels'
import { day, List, Panel, solid } from './parts'

const fields = [['title', 'Title', 'text'], ['venue', 'Venue', 'text'], ['date', 'Date', 'date'], ['start', 'Start time', 'time'], ['end', 'End time', 'time']]

export default function DrivesPage() {
  const [drives, setDrives] = useState(null)
  const [id, setId] = useState(null)
  const [adding, setAdding] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const load = () => api('/drives').then(setDrives).catch((e) => { setDrives([]); setMessage(e.message) })
  useEffect(() => { load() }, [])
  const open = drives?.find((d) => d.id === id)

  async function post(e) {
    e.preventDefault()
    const f = Object.fromEntries(new FormData(e.target))
    const at = (t) => new Date(`${f.date}T${t}`).toISOString()
    setBusy(true)
    setError('')
    try {
      await api('/drives', { title: f.title, venue: f.venue, starts_at: at(f.start), ends_at: at(f.end) })
      setAdding(false)
      setMessage('✓ Drive posted')
      load()
    } catch (err) { setError(err.message) }
    setBusy(false)
  }

  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <p role="status" className="flex-1 font-bold">{message}</p>
        <button type="button" className={solid} onClick={() => { setError(''); setMessage(''); setAdding(true) }}>+ New drive</button>
      </div>
      {!drives ? <p>Loading…</p> : <List onOpen={setId} empty="No upcoming drives." rows={drives.map((d) => ({ id: d.id, badge: new Date(d.starts_at).getDate(), title: d.title, sub: `${day(d.starts_at)} · ${d.venue}`, tag: `${d.count} interested` }))} />}
      {open && (
        <Panel title={open.title} onClose={() => setId(null)} facts={[['Date', day(open.starts_at)], ['Venue', open.venue], ['Interested', open.count], ['Checked in', open.attended]]}>
          {open.code && <div className="w-full text-center"><QRCodeSVG value={`${location.origin}/checkin/${open.code}`} size={200} marginSize={2} className="mx-auto" /><p className="mt-2 text-sm text-muted">{driveQrHelp}</p></div>}
        </Panel>
      )}
      {adding && (
        <Panel title="New donation drive" onClose={() => setAdding(false)} facts={[]}>
          <form onSubmit={post} className="w-full space-y-3">
            {fields.map(([n, label, type]) => <label key={n} className="block text-sm font-bold">{label}<input name={n} type={type} required className="field mt-1 font-normal" /></label>)}
            {error && <p role="alert" className="font-bold text-brand">{error}</p>}
            <button className={solid} disabled={busy}>{busy ? 'Posting…' : 'Post drive'}</button>
          </form>
        </Panel>
      )}
    </>
  )
}
