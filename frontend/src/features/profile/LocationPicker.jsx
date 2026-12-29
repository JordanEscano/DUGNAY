import { useState } from 'react'
import { Circle, MapContainer, TileLayer, useMapEvents } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import { api } from '../../lib/api'

// Two decimals is about 1 km, so the exact position is never saved
const round = (n) => Number(n.toFixed(2))
const solid = 'cursor-pointer rounded-2xl bg-brand px-3 py-3 text-sm font-bold text-white disabled:cursor-default disabled:opacity-50'
const outline = 'cursor-pointer rounded-2xl border border-brand/30 bg-white px-3 py-3 text-sm font-bold text-brand disabled:cursor-default disabled:opacity-50'

// Gives "Barangay, town", or nothing if it cannot be found. Our server limits how often this can be asked
const areaName = (lat, lng) => api(`/area?lat=${lat}&lng=${lng}`).then((r) => r.area).catch(() => '')

function Pick({ onPick }) {
  useMapEvents({ click: (e) => onPick(e.latlng.wrap()) })
  return null
}

export default function LocationPicker({ lat, lng, onSave }) {
  const [picking, setPicking] = useState(false)
  const [point, setPoint] = useState(null)
  const [busy, setBusy] = useState('')
  const [result, setResult] = useState(null)
  const saved = lat != null && lng != null ? [Number(lat), Number(lng)] : null
  const shown = picking && point ? point : saved

  async function save(at) {
    setBusy('Saving your location…')
    try {
      const spot = { approx_lat: round(at.lat), approx_lng: round(at.lng) }
      const area = await areaName(spot.approx_lat, spot.approx_lng)
      await onSave(area ? { ...spot, area } : spot)
      setPicking(false)
      setResult({ ok: true, text: area ? `✓ Location saved. Your area: ${area}` : '✓ Location saved. The area name was not found, so please check Your area.' })
    } catch (e) {
      setResult({ ok: false, text: `Location not saved. ${e.message}` })
    }
    setBusy('')
  }

  function useGps() {
    setPicking(false)
    setResult(null)
    if (!navigator.geolocation) return setResult({ ok: false, text: 'This device cannot find your location. Use Pick on map.' })
    setBusy('Finding your location…')
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => save({ lat: coords.latitude, lng: coords.longitude }),
      (e) => {
        setBusy('')
        setResult({ ok: false, text: e.code === 1 ? 'Location access is blocked. Allow it in your browser, or use Pick on map.' : 'Could not find your location. Try again or use Pick on map.' })
      },
      { timeout: 15000 },
    )
  }

  function startPicking() {
    setPoint(null)
    setResult(null)
    setPicking(true)
  }

  return (
    <div className="space-y-2">
      <b className="block text-sm">Your location on the map</b>
      <div className="grid grid-cols-2 gap-2">
        <button type="button" disabled={Boolean(busy)} onClick={useGps} className={solid}>Use my current location</button>
        <button type="button" disabled={Boolean(busy)} aria-pressed={picking} onClick={startPicking} className={outline}>Pick on map</button>
      </div>

      {busy && <p role="status" className="rounded-xl bg-brand-soft p-3 text-sm font-bold">{busy}</p>}
      {!busy && result && <p role="status" className={`rounded-xl p-3 text-sm font-bold ${result.ok ? 'bg-green-50 text-green-800' : 'bg-brand-soft text-brand'}`}>{result.text}</p>}

      {picking && <p className="text-sm font-bold">Tap your area on the map, then save.</p>}
      {saved || picking ? (
        // The key redraws the map when the saved spot or the mode changes. The preview cannot be dragged, so the page still scrolls on phones
        <MapContainer key={`${picking}-${saved}`} center={saved ?? [12.9, 121.8]} zoom={saved ? 14 : 6} dragging={picking} touchZoom={picking} doubleClickZoom={picking} zoomControl={picking} scrollWheelZoom={false} className="isolate h-56 rounded-2xl">
          <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' />
          {picking && <Pick onPick={setPoint} />}
          {shown && <Circle center={shown} radius={600} pathOptions={{ color: '#b3121f', fillOpacity: 0.25 }} />}
        </MapContainer>
      ) : (
        <p className="rounded-2xl border border-dashed border-brand/30 p-4 text-sm text-muted">No location saved yet.</p>
      )}

      {picking && (
        <div className="grid grid-cols-2 gap-2">
          <button type="button" disabled={!point || Boolean(busy)} onClick={() => save(point)} className={solid}>Save this location</button>
          <button type="button" disabled={Boolean(busy)} onClick={() => setPicking(false)} className={outline}>Cancel</button>
        </div>
      )}
      <p className="text-sm text-muted">Only an approximate location (about 1 km) is saved. It is sent to OpenStreetMap to find your area name.</p>
    </div>
  )
}