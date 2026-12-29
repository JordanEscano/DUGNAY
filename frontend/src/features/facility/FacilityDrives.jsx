import { useEffect, useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { api } from '../../lib/api'
import { driveQrHelp } from '../../lib/labels'
import { useAuth } from '../auth/AuthContext'

const panel = 'rounded-3xl border border-brand/15 bg-white p-5'
const field = 'h-11 w-full rounded-xl border border-stone-300 bg-white px-3 outline-none focus:border-brand'
const day = (d) => new Date(d).toLocaleDateString('en-PH', { weekday: 'short', month: 'short', day: 'numeric' })
const time = (d) => new Date(d).toLocaleTimeString('en-PH', { hour: 'numeric', minute: '2-digit' })

export default function FacilityDrives() {
  const { profile } = useAuth()
  const [drives, setDrives] = useState(null)
  const [qr, setQr] = useState(null)
  const [message, setMessage] = useState('')

  const load = () => api('/drives').then(setDrives).catch((e) => setMessage(e.message))
  useEffect(() => { load() }, [])

  async function post(e) {
    e.preventDefault()
    const form = e.target
    const f = Object.fromEntries(new FormData(form))
    try {
      await api('/drives', {
        title: f.title,
        venue: f.venue,
        starts_at: new Date(`${f.date}T${f.start}`).toISOString(),
        ends_at: new Date(`${f.date}T${f.end}`).toISOString(),
      })
      form.reset()
      setMessage('Drive posted')
      load()
    } catch (err) { setMessage(err.message) }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4 p-4 lg:p-6">
      <header>
        <h1 className="text-4xl">Drives</h1>
        <p className="text-muted">Upcoming donation drives in your community.</p>
      </header>

      {message && <p role="status" className="font-bold text-brand">{message}</p>}

      {profile.status === 'active' && (
        <form onSubmit={post} className={`${panel} grid gap-3 sm:grid-cols-2`}>
          <h2 className="text-lg font-bold sm:col-span-2">Post a drive</h2>
          <input name="title" required placeholder="Title" aria-label="Title" className={field} />
          <input name="venue" required placeholder="Venue" aria-label="Venue" className={field} />
          <input name="date" type="date" required aria-label="Date" className={field} />
          <div className="grid grid-cols-2 gap-2">
            <input name="start" type="time" required aria-label="Start time" className={field} />
            <input name="end" type="time" required aria-label="End time" className={field} />
          </div>
          <button className="btn sm:col-span-2">Post drive</button>
        </form>
      )}

      {!drives && !message && <p className="text-muted">Loading…</p>}
      {drives && !drives.length && <p className="text-muted">No upcoming drives.</p>}

      {drives?.map((d) => (
        <article key={d.id} className={`${panel} space-y-2`}>
          <h2 className="text-lg font-bold">{d.title}</h2>
          <p>{day(d.starts_at)}, {time(d.starts_at)} – {time(d.ends_at)}</p>
          <p className="text-muted">{d.venue}</p>
          <p className="text-sm text-green-800">Posted by {d.poster}</p>
          <p className="text-sm">Interested: {d.count} · Checked in: {d.attended}</p>
          {d.code && (
            <>
              <button onClick={() => setQr(qr === d.id ? null : d.id)} className="font-bold text-brand">
                {qr === d.id ? 'Hide check-in QR' : 'Show check-in QR'}
              </button>
              {qr === d.id && <QRCodeSVG value={`${location.origin}/checkin/${d.code}`} size={200} marginSize={2} className="mx-auto" />}
              {qr === d.id && <p className="text-center text-sm text-muted">{driveQrHelp}</p>}
            </>
          )}
        </article>
      ))}
    </div>
  )
}
