import { useEffect, useState } from 'react'
import { CircleMarker, MapContainer, TileLayer, Tooltip } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import { api } from '../../lib/api'

export default function AdminMap() {
  const [pins, setPins] = useState(null)
  useEffect(() => {
    Promise.all([api('/requests'), api('/requests/donors')]).then(([requests, donors]) => setPins([
      ...requests.filter((r) => r.lat && ['pending_review', 'verified', 'receiving_responses'].includes(r.status))
        .map((r) => ({ at: [r.lat, r.lng], color: r.status === 'pending_review' ? '#d97706' : '#b3121f', text: `${r.blood_group} · ${r.facility_name}` })),
      ...donors.map((d) => ({ at: [d.approx_lat, d.approx_lng], color: '#166534', text: `${d.blood_group} donor · ${d.area ?? 'approximate area'}` })),
    ])).catch(() => setPins([]))
  }, [])
  if (!pins) return <p>Loading…</p>
  return (
    <>
      <p className="flex flex-wrap gap-4 text-sm font-bold">{[['bg-amber-600', 'Pending review'], ['bg-brand', 'Verified request'], ['bg-green-800', 'Donor']].map(([c, t]) => <span key={t} className="flex items-center gap-2"><span className={`size-3 rounded-full ${c}`} />{t}</span>)}</p>
      <MapContainer center={pins[0]?.at ?? [12.9, 121.8]} zoom={pins.length ? 12 : 6} className="isolate h-[70vh] rounded-3xl">
        <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap contributors" />
        {pins.map((p, i) => <CircleMarker key={i} center={p.at} radius={10} pathOptions={{ color: p.color, fillOpacity: 0.7 }}><Tooltip>{p.text}</Tooltip></CircleMarker>)}
      </MapContainer>
    </>
  )
}
