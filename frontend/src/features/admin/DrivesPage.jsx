import { useEffect, useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { api } from '../../lib/api'
import { driveQrHelp } from '../../lib/labels'
import { Card, day, line, solid } from './parts'

export default function DrivesPage() {
  const [drives, setDrives] = useState([])
  const [qr, setQr] = useState(null)
  const [message, setMessage] = useState('')
  const load = () => api('/drives').then(setDrives).catch((e) => setMessage(e.message))
  useEffect(() => { load() }, [])

  async function post(e) {
    e.preventDefault()
    const form = e.target
    const f = Object.fromEntries(new FormData(form))
    const at = (t) => new Date(`${f.date}T${t}`).toISOString()
    try {
      await api('/drives', { title: f.title, venue: f.venue, starts_at: at(f.start), ends_at: at(f.end) })
      form.reset()
      setMessage('Drive posted')
      load()
    } catch (err) { setMessage(err.message) }
  }

  return (
    <div className="grid items-start gap-4 xl:grid-cols-[2fr_1fr]">
      <Card title="Upcoming drives">
        {!drives.length && <p className="text-muted">No upcoming drives.</p>}
        {drives.map((d) => (
          <div key={d.id} className="py-3">
            <div className="flex flex-wrap items-center gap-3">
              <p className="flex-1"><b className="block">{d.title}</b><span className="text-sm text-muted">{day(d.starts_at)} · {d.venue} · {d.count} interested, {d.attended} checked in</span></p>
              <button className={line} onClick={() => setQr(qr === d.id ? null : d.id)}>Check-in QR</button>
            </div>
            {qr === d.id && <QRCodeSVG value={`${location.origin}/checkin/${d.code}`} size={200} marginSize={2} className="mx-auto mt-3" />}
            {qr === d.id && <p className="mt-2 text-center text-sm text-muted">{driveQrHelp}</p>}
          </div>
        ))}
      </Card>
      <Card title="Post a drive">
        <form onSubmit={post} className="space-y-2">
          {[['title', 'Title', 'text'], ['venue', 'Venue', 'text'], ['date', 'Date', 'date'], ['start', 'Start time', 'time'], ['end', 'End time', 'time']].map(([n, label, type]) => (
            <label key={n} className="block text-sm font-bold">{label}<input name={n} type={type} required className="field mt-1 font-normal" /></label>
          ))}
          <button className={solid}>Post drive</button>
          <p role="status">{message}</p>
        </form>
      </Card>
    </div>
  )
}
