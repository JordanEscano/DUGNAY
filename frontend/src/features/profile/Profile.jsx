import { useEffect, useRef, useState } from 'react'
import { api } from '../../lib/api'
import { useAuth } from '../auth/AuthContext'
import LocationPicker from './LocationPicker'
import ProfileShell, { card } from './ProfileShell'
import RequesterProfile from './RequesterProfile'

const options = [['available', 'Available'], ['unavailable', 'Unavailable'], ['temporarily_unavailable', 'Temporarily unavailable']]
const days = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']
const showDate = (d) => new Date(`${d}T00:00`).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' })
const showTime = (t) => new Date(t).toLocaleString('en-PH', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })
const toggle = (on, color = 'border-brand bg-brand') =>
  `cursor-pointer rounded-2xl border py-3 text-sm font-bold ${on ? `${color} text-white` : 'border-brand/20 bg-white'}`

export default function Profile() {
  const { profile } = useAuth()
  const isDonor = profile.role === 'donor'
  const [donor, setDonor] = useState(null)
  const [message, setMessage] = useState('')
  // Finding a location takes a few seconds, so read the newest details when saving it
  const latest = useRef(null)
  latest.current = donor

  const load = () => api('/donor').then(setDonor).catch((e) => setMessage(e.message))
  useEffect(() => { if (isDonor) load() }, [isDonor])

  async function send(path, body, done) {
    try {
      await api(path, body)
      setMessage(done)
      return true
    } catch (e) {
      setMessage(e.message)
      return false
    }
  }

  // Availability settings save as soon as they change
  function update(changes) {
    const next = { ...donor, ...changes, updated_at: new Date().toISOString() }
    setDonor(next)
    send('/donor', next, 'Saved')
  }

  // Throws if the server refuses, so the picker only says saved when it is
  async function saveLocation(spot) {
    const next = { ...latest.current, ...spot, updated_at: new Date().toISOString() }
    await api('/donor', next)
    setDonor((d) => ({ ...d, ...spot, updated_at: next.updated_at }))
  }

  function saveReminder(remind_on, enabled) {
    const reminder = { remind_on, enabled }
    setDonor({ ...donor, reminder })
    send('/donor/reminder', reminder, 'Reminder saved')
  }

  async function addRecord(e) {
    e.preventDefault()
    const form = e.target
    if (await send('/donor/records', Object.fromEntries(new FormData(form)), 'Entry added')) {
      form.reset()
      load()
    }
  }

  if (!isDonor) return <RequesterProfile />

  const chips = {
    available: ['Available to donate', 'bg-green-50 text-green-800'],
    unavailable: ['Unavailable', 'bg-stone-100 text-muted'],
    temporarily_unavailable: ['Temporarily unavailable', 'bg-amber-50 text-amber-800'],
  }
  const chip = chips[donor?.availability]

  return (
    <ProfileShell
      subtitle="Your availability, donations and account"
      action={chip && <span className={`rounded-full px-4 py-2 text-sm font-bold ${chip[1]}`}>● {chip[0]}</span>}
      stats={[[donor?.blood_group ?? '–', 'Self-reported', 'text-brand'], [donor?.records.length ?? '–', 'Donations']]}
    >
      {message && <p role="status" className="sticky top-2 z-10 rounded-xl bg-brand-soft p-3 font-bold">{message}</p>}
      {donor && (
        <>
          <section className={`${card} space-y-3`}>
            <h2 className="text-lg font-bold">Availability</h2>
            <p className="text-sm text-muted">Last updated {showTime(donor.updated_at)}</p>
            <div className="grid grid-cols-3 gap-2">
              {options.map(([value, label]) => (
                <button key={value} aria-pressed={donor.availability === value} onClick={() => update({ availability: value })} className={toggle(donor.availability === value, value === 'available' ? 'border-green-800 bg-green-800' : undefined)}>{label}</button>
              ))}
            </div>
            <b className="block">Contact me on</b>
            <div className="grid grid-cols-7 gap-1">
              {days.map((day, i) => {
                const on = donor.contact_days.includes(i + 1)
                return <button key={day} aria-pressed={on} className={toggle(on)} onClick={() => update({ contact_days: on ? donor.contact_days.filter((d) => d !== i + 1) : [...donor.contact_days, i + 1] })}>{day}</button>
              })}
            </div>
            <div className="grid grid-cols-2 gap-2">
              {[['contact_start', 'From'], ['contact_end', 'To']].map(([key, label]) => (
                <label key={key} className="text-sm font-bold">{label}<input type="time" defaultValue={donor[key]?.slice(0, 5) ?? ''} onBlur={(e) => update({ [key]: e.target.value || null })} className="field mt-1 font-normal" /></label>
              ))}
            </div>
            <label className="block text-sm font-bold">Your area<input key={donor.area ?? ''} defaultValue={donor.area ?? ''} placeholder="Barangay, town" maxLength={80} onBlur={(e) => update({ area: e.target.value || null })} className="field mt-1 font-normal" /></label>
            <p className="text-sm text-muted">This fills in when you set your location below. You can change it.</p>
            <LocationPicker lat={donor.approx_lat} lng={donor.approx_lng} onSave={saveLocation} />
          </section>

          <section className={`${card} space-y-3`}>
            <h2 className="text-lg font-bold">Donation record</h2>
            {!donor.records.length && <p className="text-muted">No donations yet. Add your first one below.</p>}
            {donor.records.map((r) => <p key={r.id} className="rounded-2xl border border-l-6 border-brand/15 border-l-brand p-4"><b className="block">{showDate(r.donated_on)}</b><span className="text-muted">{r.place}</span></p>)}
            <details>
              <summary className="cursor-pointer font-bold text-brand">+ Add entry</summary>
              <form onSubmit={addRecord} className="mt-3 space-y-2">
                <input type="date" name="donated_on" required aria-label="Donation date" max={new Date().toLocaleDateString('en-CA')} className="field" />
                <input name="place" required placeholder="Place" aria-label="Place" className="field" />
                <button className="btn">Add entry</button>
              </form>
            </details>
            <div className="flex items-end gap-3">
              <label className="flex-1 font-bold">Follow-up reminder<input type="date" defaultValue={donor.reminder?.remind_on ?? ''} onBlur={(e) => e.target.value && saveReminder(e.target.value, true)} className="field mt-1 font-normal" /></label>
              <input type="checkbox" role="switch" aria-label="Reminder on" disabled={!donor.reminder} checked={donor.reminder?.enabled ?? false} onChange={(e) => saveReminder(donor.reminder.remind_on, e.target.checked)} className="mb-4 size-6 accent-brand disabled:opacity-50" />
            </div>
            <p className="text-sm text-muted">Reminders are set by you. DUGNAY does not decide medical eligibility.</p>
          </section>
        </>
      )}
    </ProfileShell>
  )
}