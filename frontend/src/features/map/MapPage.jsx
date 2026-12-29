import { Fragment, useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import L from 'leaflet'
import { Bell, LocateFixed, Lock, Plus, QrCode, Search, SlidersHorizontal } from 'lucide-react'
import { Circle, MapContainer, Marker, TileLayer } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import { api } from '../../lib/api'
import { useAuth } from '../auth/AuthContext'
import { RequestCard, canRequest, useRequests } from '../requests/Requests'

const groups = ['All', 'A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-']
const pin = (group, red) => L.divIcon({
  className: '',
  iconSize: [40, 40],
  html: `<span class="grid size-10 place-items-center rounded-full border-2 text-sm font-bold shadow ${red ? 'border-white bg-brand text-white' : 'border-green-800 bg-white text-green-800'}">${group}</span>`,
})

export default function MapPage() {
  const { profile } = useAuth()
  const navigate = useNavigate()
  const { list, error } = useRequests()
  const [donors, setDonors] = useState(null)
  const [group, setGroup] = useState('All')
  const [search, setSearch] = useState('')
  const [onlyNow, setOnlyNow] = useState(false)
  const [tab, setTab] = useState('requests')
  const [here, setHere] = useState(null)
  const [map, setMap] = useState(null)
  const [sheet, setSheet] = useState(1) // mobile panel: 0 closed, 1 half, 2 tall
  const startY = useRef(0)
  const swiped = useRef(false)
  useEffect(() => {
    const timer = setTimeout(() => map?.invalidateSize(), 250)
    return () => clearTimeout(timer)
  }, [map, sheet])
  const swipe = {
    onPointerDown: (e) => {
      startY.current = e.clientY
      swiped.current = false
      e.currentTarget.setPointerCapture(e.pointerId)
    },
    onPointerUp: (e) => {
      const moved = e.clientY - startY.current
      if (Math.abs(moved) < 30) return
      swiped.current = true
      if (moved > 0) e.currentTarget.closest('aside').scrollTop = 0
      setSheet((s) => Math.min(2, Math.max(0, s + (moved > 0 ? -1 : 1))))
    },
  }
  useEffect(() => { api('/requests/donors').then(setDonors).catch(() => setDonors([])) }, [])
  if (!list || !donors) return <p className="p-6">{error || 'Loading…'}</p>

  const match = (x) => (group === 'All' || x.blood_group === group) &&
    `${x.area ?? ''} ${x.facility_name ?? ''}`.toLowerCase().includes(search.toLowerCase())
  const requests = list.filter((r) => match(r) && r.lat && ['verified', 'receiving_responses'].includes(r.status))
  const shown = donors.filter((d) => match(d) && (!onlyNow || d.availability === 'available'))
  // Your position stays in the browser and is only used for distances
  const km = (at) => here && (L.latLng(here).distanceTo(at) / 1000).toFixed(1)
  const locate = () => navigator.geolocation.getCurrentPosition(({ coords }) => {
    setHere([coords.latitude, coords.longitude])
    map.flyTo([coords.latitude, coords.longitude], 14)
  })
  const pins = [
    ...requests.map((r) => ({ key: r.id, at: [r.lat, r.lng], group: r.blood_group, red: true })),
    ...shown.map((d, i) => ({ key: `d${i}`, at: [d.approx_lat, d.approx_lng], group: d.blood_group })),
  ]

  const round = 'grid size-11 shrink-0 cursor-pointer place-items-center rounded-full bg-white text-brand shadow-lg'
  const select = 'hidden rounded-full border border-stone-300 bg-white px-4 py-2.5 font-bold lg:block'

  return (
    <div className="relative flex h-[calc(100dvh-4.5rem)] flex-col max-md:-mb-6 md:h-dvh lg:grid lg:grid-cols-[1fr_24rem] lg:grid-rows-[auto_1fr] lg:gap-4 lg:p-4">
      <header className="absolute inset-x-3 top-3 z-[600] flex items-center gap-3 lg:static lg:col-span-2">
        <h1 className="hidden text-4xl lg:block">Find blood</h1>
        <label className="flex min-w-0 flex-1 items-center gap-3 rounded-2xl bg-white py-1.5 pr-2 pl-4 shadow-lg lg:rounded-full lg:border lg:border-stone-300 lg:shadow-none">
          <Search size={20} className="text-muted" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search area or facility" aria-label="Search area or facility" className="min-w-0 flex-1 py-2 outline-none" />
          <button aria-label="Only donors available now" aria-pressed={onlyNow} onClick={() => setOnlyNow(!onlyNow)} className={`cursor-pointer rounded-xl p-2 lg:hidden ${onlyNow ? 'bg-brand text-white' : 'bg-brand-soft text-brand'}`}><SlidersHorizontal size={20} /></button>
        </label>
        <select value={group} onChange={(e) => setGroup(e.target.value)} aria-label="Blood group" className={select}>
          {groups.map((g) => <option key={g} value={g}>Blood group: {g}</option>)}
        </select>
        <select value={onlyNow ? 'now' : ''} onChange={(e) => setOnlyNow(!!e.target.value)} aria-label="Availability" className={select}>
          <option value="">Availability: Any</option><option value="now">Available now</option>
        </select>
        <Link to="/notifications" aria-label="Alerts" className={round}><Bell size={20} /></Link>
        {canRequest(profile) && <Link to="/requests/new" className="hidden rounded-full bg-brand px-5 py-3 font-bold text-white lg:block">+ Request blood</Link>}
      </header>
      <div className="relative isolate min-h-0 flex-1 overflow-hidden lg:rounded-3xl">
        <div className="absolute inset-x-0 top-20 z-[500] flex gap-2 overflow-x-auto px-3 pb-2 lg:top-3 lg:right-auto lg:left-3 lg:max-w-[calc(100%-5rem)] lg:rounded-full lg:bg-white lg:p-1.5 lg:shadow">
          {groups.map((g) => (
            <button key={g} onClick={() => setGroup(g)} className={`shrink-0 cursor-pointer rounded-full px-4 py-2 font-bold shadow lg:shadow-none ${group === g ? 'bg-brand text-white' : 'bg-white'}`}>{g}</button>
          ))}
        </div>
        <button aria-label="Locate me" onClick={locate} className={`${round} absolute right-3 bottom-24 z-[500] lg:bottom-9`}><LocateFixed /></button>
        <p className="absolute bottom-9 left-3 z-[500] flex lg:hidden items-center gap-2 rounded-full bg-white px-4 py-2.5 text-xs font-bold shadow"><Lock size={14} className="text-brand" />Pins show approximate areas only</p>
        <div className="absolute bottom-3 left-3 z-[500] hidden space-y-2 rounded-2xl bg-white p-4 text-sm font-bold shadow lg:block">
          {[['bg-brand', 'Verified blood request'], ['border-2 border-green-800', 'Donor'], ['border border-dashed border-stone-400 bg-stone-100', 'Approximate area, not an address']].map(([dot, text]) => (
            <p key={text} className="flex items-center gap-3"><span className={`size-4 rounded-full ${dot}`} />{text}</p>
          ))}
        </div>
        <div className="absolute top-3 right-3 z-[500] hidden overflow-hidden rounded-2xl bg-white text-2xl shadow lg:grid">
          <button aria-label="Zoom in" onClick={() => map.zoomIn()} className="size-11 cursor-pointer border-b border-stone-200">+</button>
          <button aria-label="Zoom out" onClick={() => map.zoomOut()} className="size-11 cursor-pointer">−</button>
        </div>
        <MapContainer ref={setMap} zoomControl={false} className="h-full" center={pins[0]?.at ?? [12.9, 121.8]} zoom={pins.length ? 14 : 6}>
          <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap contributors" />
          {pins.map((p) => (
            <Fragment key={p.key}>
              <Circle center={p.at} radius={500} pathOptions={{ color: p.red ? '#b3121f' : '#166534', weight: 1, dashArray: '4' }} />
              <Marker position={p.at} icon={pin(p.group, p.red)} />
            </Fragment>
          ))}
        </MapContainer>
      </div>
      <aside className={`relative overflow-x-hidden -mt-5 shrink-0 space-y-3 transition-[max-height] rounded-t-3xl ${['max-h-28 overflow-hidden', 'max-h-[45%] overflow-y-auto', 'max-h-[80%] overflow-y-auto'][sheet]} lg:overflow-y-auto bg-paper p-4 shadow-[0_-8px_24px_rgb(0_0_0/.08)] lg:mt-0 lg:max-h-none lg:rounded-3xl lg:border lg:border-brand/15 lg:bg-white lg:shadow-none`}>
        <button {...swipe} onClick={() => { if (!swiped.current) setSheet((s) => (s === 1 ? 0 : 1)) }} aria-label="Swipe or tap to resize the list" className="sticky -top-4 z-10 -mx-4 -mt-4 flex w-[calc(100%+2rem)] cursor-grab touch-none justify-center bg-paper py-3 lg:hidden">
          <span className="h-1.5 w-12 rounded-full bg-stone-300" />
        </button>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div {...swipe} className="min-w-36 flex-1 touch-none">
            <h2 className="font-display text-3xl uppercase">Near you</h2>
            <p className="text-sm text-muted">{requests.length} requests · {shown.length} donors</p>
          </div>
          {canRequest(profile) && <Link to="/requests/new" className="flex items-center gap-2 rounded-full bg-brand px-5 py-3 font-bold text-white shadow-lg lg:hidden"><Plus size={18} />Request blood</Link>}
        </div>
        <div className="grid grid-cols-2 rounded-2xl bg-brand-soft p-1">
          {['requests', 'donors'].map((t) => (
            <button key={t} onClick={() => setTab(t)} className={`cursor-pointer rounded-xl py-2 font-bold capitalize ${tab === t ? 'bg-white shadow' : ''}`}>{t}</button>
          ))}
        </div>
        {tab === 'requests' && requests.map((r, i) => i ? <RequestCard key={r.id} r={r} km={km([r.lat, r.lng])} /> : (
          <div key={r.id} className="rounded-3xl border-2 border-brand bg-white [&>a]:border-0">
            <RequestCard r={r} km={km([r.lat, r.lng])} />
            <div className="flex gap-2 px-4 pb-4">
              <Link to={`/requests/${r.id}`} className="btn text-center">{profile.role !== 'donor' ? 'View request' : r.responded ? 'You responded' : 'Respond to this request'}</Link>
              {r.mine && <Link to={`/requests/${r.id}/share`} aria-label="Share QR code" className="grid w-14 shrink-0 place-items-center rounded-2xl border border-brand text-brand"><QrCode /></Link>}
            </div>
          </div>
        ))}
        {tab === 'requests' && shown.length > 0 && <b className="block text-sm">Donors nearby</b>}
        {shown.map((d, i) => (
          <div key={i} className="flex flex-wrap items-center gap-3 rounded-3xl border border-green-800/20 bg-white p-4">
            <span className="grid size-14 place-items-center rounded-full border-2 border-green-800 text-lg font-bold text-green-800">{d.blood_group}</span>
            <p className="min-w-32 flex-1"><b className="block">{{ available: 'Available now', outside_hours: 'Outside contact hours' }[d.availability] ?? 'Temporarily unavailable'}</b>{d.area}{here && ` · ~${km([d.approx_lat, d.approx_lng])} km`}</p>
            {d.user_id !== profile.id && canRequest(profile) && (
              <button onClick={() => navigate(`/requests/new?donor=${d.user_id}`)} className="cursor-pointer rounded-xl bg-brand px-3 py-2 font-bold text-white">Ask</button>
            )}
            {d.user_id !== profile.id && (
              <button onClick={() => api('/chats', { donor_id: d.user_id }).then((c) => navigate(`/messages/${c.id}`))}
                className="cursor-pointer rounded-xl border border-brand px-3 py-2 font-bold text-brand">Message</button>
            )}
          </div>
        ))}
      </aside>
    </div>
  )
}