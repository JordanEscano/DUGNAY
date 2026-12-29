import { useEffect, useState } from 'react'
import { useParams } from 'react-router'
import { QRCodeSVG } from 'qrcode.react'
import { api } from '../../lib/api'
import { driveQrHelp } from '../../lib/labels'
import { useAuth } from '../auth/AuthContext'

const card = 'rounded-3xl border border-brand/15 bg-white p-5'
const key = (d) => new Date(d).toLocaleDateString('en-CA')
const time = (d) => new Date(d).toLocaleTimeString('en-PH', { hour: 'numeric', minute: '2-digit' })

export default function Drives() {
  const { profile } = useAuth()
  const [drives, setDrives] = useState([])
  const [month, setMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1))
  const [day, setDay] = useState(null)
  const [qr, setQr] = useState(null)
  const [message, setMessage] = useState('')

  const load = () => api('/drives').then(setDrives).catch((e) => setMessage(e.message))
  useEffect(() => { load() }, [])

  const canPost = profile.role === 'admin' || (profile.role === 'facility' && profile.status === 'active')
  const y = month.getFullYear()
  const m = month.getMonth()
  const shown = day ? drives.filter((d) => key(d.starts_at) === day) : drives

  async function post(e) {
    e.preventDefault()
    const form = e.target
    const f = Object.fromEntries(new FormData(form))
    try {
      await api('/drives', {
        title: f.title, venue: f.venue,
        starts_at: new Date(`${f.date}T${f.start}`).toISOString(),
        ends_at: new Date(`${f.date}T${f.end}`).toISOString(),
      })
      form.reset()
      setMessage('Drive posted')
      load()
    } catch (err) { setMessage(err.message) }
  }

  return (
    <div className="grid content-start items-start gap-4 p-4 lg:p-6 lg:grid-cols-2 lg:[&>h1]:col-span-2">
      <h1 className="font-display text-4xl uppercase">Donation drives</h1>
      <div className="space-y-2">
      <section className={card}>
        <div className="flex items-center justify-between">
          <button aria-label="Previous month" onClick={() => setMonth(new Date(y, m - 1, 1))} className="px-4">‹</button>
          <b>{month.toLocaleDateString('en-PH', { month: 'long', year: 'numeric' })}</b>
          <button aria-label="Next month" onClick={() => setMonth(new Date(y, m + 1, 1))} className="px-4">›</button>
        </div>
        <div className="mt-3 grid grid-cols-7 gap-1 text-center">
          {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => <b key={d} className="text-sm text-muted">{d}</b>)}
          {Array.from({ length: month.getDay() }, (_, i) => <span key={`e${i}`} />)}
          {Array.from({ length: new Date(y, m + 1, 0).getDate() }, (_, i) => {
            const date = key(new Date(y, m, i + 1))
            const has = drives.some((d) => key(d.starts_at) === date)
            return (
              <button key={date} onClick={() => setDay(day === date ? null : date)}
                className={`cursor-pointer rounded-full py-2 ${day === date ? 'bg-brand text-white' : date === key(new Date()) ? 'border border-brand' : ''}`}>
                {i + 1}
                <span className={`mx-auto block size-1.5 rounded-full ${has ? 'bg-brand' : ''}`} />
              </button>
            )
          })}
        </div>
      </section>
      <p className="text-sm text-muted"><span className="text-brand">●</span> Drive day &nbsp; ○ Today</p>
      </div>
      <div className="space-y-4">
      {message && <p role="status" className="font-bold text-brand">{message}</p>}
      {shown.length === 0 && <p className="text-muted">No upcoming drives{day && ' on this day'}.</p>}
      {shown.map((d, i) => i > 0 && !day ? (
        <button key={d.id} onClick={() => setDay(key(d.starts_at))} className="flex w-full cursor-pointer items-center gap-4 rounded-2xl border border-brand/15 bg-white p-3 text-left">
          <b className="grid size-12 place-items-center rounded-xl bg-brand-soft font-display text-2xl text-brand">{new Date(d.starts_at).getDate()}</b>
          <span><b className="block">{d.title}</b><span className="text-sm text-muted">{time(d.starts_at)} – {time(d.ends_at)}</span></span>
        </button>
      ) : (
        <article key={d.id} className={`${card} space-y-2`}>
          <div className="flex items-center gap-4">
            <p className="rounded-2xl bg-brand-soft px-4 py-2 text-center font-bold text-brand">{new Date(d.starts_at).toLocaleDateString('en-PH', { weekday: 'short' })}<span className="block font-display text-4xl">{new Date(d.starts_at).getDate()}</span></p>
            <h2 className="text-lg font-bold">{d.title}</h2>
          </div>
          <p>{new Date(d.starts_at).toLocaleDateString('en-PH', { weekday: 'short', month: 'short', day: 'numeric' })}, {time(d.starts_at)} – {time(d.ends_at)}</p>
          <p className="text-muted">{d.venue}</p>
          <p className="text-sm text-green-800">Posted by {d.poster}</p>
          <button disabled={d.interested} className="btn" onClick={() => api(`/drives/${d.id}/interest`, {}).then(load).catch((e) => setMessage(e.message))}>
            {d.interested ? 'You are interested' : "I'm interested"}
          </button>
          {d.code && (
            <>
              <p className="text-sm">Interested: {d.count}, checked in: {d.attended}</p>
              <button onClick={() => setQr(qr === d.id ? null : d.id)} className="font-bold text-brand">Show check-in QR</button>
              {qr === d.id && <QRCodeSVG value={`${location.origin}/checkin/${d.code}`} size={200} marginSize={2} className="mx-auto" />}
              {qr === d.id && <p className="text-center text-sm text-muted">{driveQrHelp}</p>}
            </>
          )}
        </article>
      ))}
      {canPost && (
        <form onSubmit={post} className={`${card} space-y-2`}>
          <h2 className="text-lg font-bold">Post a drive</h2>
          <input name="title" required placeholder="Title" aria-label="Title" className="field" />
          <input name="venue" required placeholder="Venue" aria-label="Venue" className="field" />
          <input name="date" type="date" required aria-label="Date" className="field" />
          <div className="grid grid-cols-2 gap-2">
            <input name="start" type="time" required aria-label="Start time" className="field" />
            <input name="end" type="time" required aria-label="End time" className="field" />
          </div>
          <button className="btn">Post drive</button>
        </form>
      )}
      </div>
    </div>
  )
}

export function CheckIn() {
  const { code } = useParams()
  const [message, setMessage] = useState('')
  return (
    <div className="mx-auto max-w-md space-y-4 p-6">
      <h1 className="font-display text-4xl uppercase">Event check-in</h1>
      <button className="btn" onClick={() => api('/drives/checkin', { code }).then((d) => setMessage(`Checked in: ${d.title}`)).catch((e) => setMessage(e.message))}>
        Check me in
      </button>
      <p role="status" className="font-bold">{message}</p>
    </div>
  )
}
