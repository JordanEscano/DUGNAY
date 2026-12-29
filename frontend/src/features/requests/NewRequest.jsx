import { useState } from 'react'
import { ChevronLeft, Clock, ShieldCheck, UserRound } from 'lucide-react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { CircleMarker, MapContainer, TileLayer, useMapEvents } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import { api } from '../../lib/api'

const groups = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-']
const box = (on) => `cursor-pointer rounded-2xl border py-3 font-bold ${on ? 'border-brand bg-brand text-white' : 'border-brand/20 bg-white'}`
const routeBox = (on) => `cursor-pointer rounded-2xl border p-4 text-left ${on ? 'border-brand bg-brand-soft' : 'border-brand/20 bg-white'}`

function Pick({ onPick }) {
  useMapEvents({ click: (e) => onPick(e.latlng) })
  return null
}

export default function NewRequest() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const donorId = params.get('donor') // set when a donor was picked on the map
  const [route, setRoute] = useState(donorId ? 'donor' : 'facility')
  const [group, setGroup] = useState(null)
  const [bags, setBags] = useState(1)
  const [point, setPoint] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const direct = route === 'donor'
  const missingDonor = direct && !donorId

  async function submit(e) {
    e.preventDefault()
    const f = Object.fromEntries(new FormData(e.target))
    setBusy(true)
    try {
      const { id } = await api('/requests', {
        route,
        target_donor_id: direct ? donorId : undefined,
        blood_group: group,
        bags,
        facility_name: f.facility,
        needed_by: new Date(`${f.date}T${f.time}`).toISOString(),
        donate_at: new Date(`${f.donate_date}T${f.donate_time}`).toISOString(),
        place_address: f.address,
        instructions: f.notes || undefined,
        lat: point && Number(point.lat.toFixed(3)),
        lng: point && Number(point.lng.toFixed(3)),
      })
      navigate(`/requests/${id}`)
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="grid content-start items-start gap-4 p-4 lg:p-6 lg:grid-cols-2">
      <header className="flex items-center gap-4 lg:col-span-2">
        <button type="button" aria-label="Back" onClick={() => navigate(-1)} className="grid size-12 cursor-pointer place-items-center rounded-full border border-brand/20 bg-white"><ChevronLeft /></button>
        <h1 className="text-3xl">New blood request</h1>
      </header>

      <div className="space-y-4">
        <b className="block">Who should be asked?</b>
        <div className="grid gap-2">
          <button type="button" aria-pressed={!direct} onClick={() => setRoute('facility')} className={routeBox(!direct)}>
            <b className="block">Ask the hospital or blood center</b>
            <span className="text-sm text-muted">They check the request first, then donors can see it.</span>
          </button>
          <button type="button" aria-pressed={direct} onClick={() => setRoute('donor')} className={routeBox(direct)}>
            <b className="block">Ask one donor directly</b>
            <span className="text-sm text-muted">Only the donor you pick sees it. No hospital check.</span>
          </button>
        </div>

        {direct && donorId && (
          <p className="flex gap-3 rounded-2xl bg-brand-soft p-4 text-sm"><UserRound className="shrink-0 text-brand" /><span>You picked a donor on the map. They will see this request and can say yes or no.</span></p>
        )}
        {missingDonor && (
          <p className="rounded-2xl border border-brand/20 bg-white p-4 text-sm">To ask one donor, open the map, pick a donor, and tap <b>Ask</b>. <Link to="/map" className="font-bold text-brand">Go to the map →</Link></p>
        )}

        <b className="block">Blood group needed</b>
        <div className="grid grid-cols-4 gap-2">
          {groups.map((g) => <button type="button" key={g} aria-pressed={group === g} onClick={() => setGroup(g)} className={box(group === g)}>{g}</button>)}
        </div>
        <div className="flex items-center gap-3 rounded-2xl border border-brand/20 bg-white p-4">
          <p className="flex-1"><b className="block">How many bags?</b><span className="text-sm text-muted">As stated by the facility</span></p>
          <button type="button" aria-label="Fewer" onClick={() => setBags(Math.max(1, bags - 1))} className={`${box(false)} size-12 !rounded-full`}>−</button>
          <b className="w-8 text-center text-2xl">{bags}</b>
          <button type="button" aria-label="More" onClick={() => setBags(Math.min(20, bags + 1))} className={`${box(true)} size-12 !rounded-full`}>+</button>
        </div>
      </div>

      <div className="space-y-4">
        <b className="block">Hospital or blood center</b>
        <input name="facility" required aria-label="Hospital or blood center" placeholder="Hospital or blood center name" className="field" />
        <input name="address" required minLength={5} aria-label="Hospital address" placeholder="Address where the donation happens" className="field" />
        <p className="text-sm text-muted">Tap the map to pin the hospital.</p>
        <MapContainer center={[12.9, 121.8]} zoom={5} className="isolate h-64 rounded-2xl">
          <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap contributors" />
          <Pick onPick={setPoint} />
          {point && <CircleMarker center={point} radius={10} pathOptions={{ color: '#b3121f', fillOpacity: 0.8 }} />}
        </MapContainer>

        <div className="grid grid-cols-2 gap-2">
          <label className="font-bold">Donation date<input type="date" name="donate_date" required className="field mt-2 font-normal" /></label>
          <label className="font-bold">Donation time<input type="time" name="donate_time" required className="field mt-2 font-normal" /></label>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <label className="font-bold">Needed by<input type="date" name="date" required className="field mt-2 font-normal" /></label>
          <label className="font-bold">Time<input type="time" name="time" required className="field mt-2 font-normal" /></label>
        </div>
        <label className="block font-bold">Notes for donors (optional)
          <textarea name="notes" maxLength={500} rows={2} placeholder="For example: which counter to go to" className="field mt-2 h-auto py-2 font-normal" />
        </label>

        <p className="flex gap-3 rounded-2xl bg-brand-soft p-4 text-sm"><ShieldCheck className="shrink-0 text-brand" /><span><b>Keep it private.</b> Don't post patient names or diagnoses. Share details in private chat after a donor responds.</span></p>
        {!direct && <p className="flex gap-2 text-sm text-muted"><Clock size={18} className="shrink-0" />An administrator or approved facility reviews every request before it appears on the map.</p>}
      </div>

      {error && <p role="alert" className="text-brand">{error}</p>}
      <div className="sticky bottom-20 z-10 lg:col-span-2 space-y-2 bg-paper py-3 md:bottom-0">
        <p className="flex justify-between text-sm"><span className="text-muted">Your request</span><b>{group ?? 'Choose a group'} · {bags} bag{bags > 1 && 's'}</b></p>
        <button disabled={busy || !group || missingDonor} className="btn">{direct ? 'Send to this donor' : 'Submit for review'}</button>
      </div>
    </form>
  )
}
