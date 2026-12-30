import { useEffect, useState } from 'react'
import { CircleMarker, MapContainer, Popup, TileLayer } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import { api } from '../../lib/api'
import { statusName, Tabs } from './parts'

const colors = { pending: '#d97706', verified: '#b3121f', donor: '#166534' }

export default function AdminMap() {
  const [pins, setPins] = useState(null)
  const [error, setError] = useState('')
  const [kind, setKind] = useState('all')
  const [group, setGroup] = useState('')
  useEffect(() => {
    Promise.all([api('/requests'), api('/requests/donors')]).then(([requests, donors]) => setPins([
      ...requests.filter((r) => r.lat && ['pending_review', 'verified', 'receiving_responses'].includes(r.status))
        .map((r) => ({ at: [r.lat, r.lng], kind: r.status === 'pending_review' ? 'pending' : 'verified', group: r.blood_group, title: r.facility_name, text: `${statusName(r.status)} · ${r.bags} bag${r.bags > 1 ? 's' : ''}` })),
      ...donors.map((d) => ({ at: [d.approx_lat, d.approx_lng], kind: 'donor', group: d.blood_group, title: 'Donor', text: d.area ?? 'Approximate area' })),
    ])).catch((e) => { setError(e.message); setPins([]) })
  }, [])
  if (!pins) return <p>Loading…</p>
  const inGroup = pins.filter((p) => !group || p.group === group)
  const tabs = [['all', 'All'], ['pending', 'Pending'], ['verified', 'Verified'], ['donor', 'Donors']].map(([k, label]) => [k, label, inGroup.filter((p) => k === 'all' || p.kind === k).length])
  return (
    <>
      {error && <p role="alert" className="font-bold text-brand">{error}</p>}
      <div className="flex flex-wrap items-center gap-3">
        <Tabs tabs={tabs} tab={kind} onChange={setKind} />
        <select aria-label="Blood group" value={group} onChange={(e) => setGroup(e.target.value)} className="field !w-auto">
          <option value="">All blood groups</option>
          {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map((g) => <option key={g}>{g}</option>)}
        </select>
      </div>
      <MapContainer center={pins[0]?.at ?? [12.9, 121.8]} zoom={pins.length ? 12 : 6} className="isolate h-[70vh] rounded-3xl">
        <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' />
        {inGroup.filter((p) => kind === 'all' || p.kind === kind).map((p) => (
          <CircleMarker key={`${p.kind}-${p.group}-${p.at}-${p.title}`} center={p.at} radius={11} pathOptions={{ color: colors[p.kind], fillOpacity: 0.7 }}>
            <Popup><b>{p.group} · {p.title}</b><br />{p.text}</Popup>
          </CircleMarker>
        ))}
      </MapContainer>
    </>
  )
}
