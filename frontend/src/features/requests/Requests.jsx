import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { Calendar, Check, ChevronLeft, ChevronRight, Info, Lock, Share2, MapPin, QrCode, ShieldCheck, Clock, Droplet, Plus, Search } from 'lucide-react'
import { api } from '../../lib/api'
import { statusLabel as labels, statusTone as chipTone } from '../../lib/labels'
import { useAuth } from '../auth/AuthContext'

// Steps shown on the request status bar (plain words, see lib/labels.js)
const steps = [['pending_review', 'Waiting for check'], ['verified', 'Open'], ['fulfilled', 'Done']]
const stepOf = { pending_review: 0, verified: 1, receiving_responses: 1, fulfilled: 2 }
const outline = 'flex-1 cursor-pointer rounded-2xl border border-brand bg-white py-3 font-bold text-brand'
const when = (d) => new Date(d).toLocaleString('en-PH', { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })
export const canRequest = (p) => p.status === 'active' && ['requester', 'facility'].includes(p.role)

export function useRequests() {
  const [list, setList] = useState(null)
  const [error, setError] = useState('')
  const load = () => api('/requests').then(setList).catch((e) => setError(e.message))
  useEffect(() => { load() }, [])
  return { list, error, setError, load }
}

const chip = 'rounded-full px-3 py-1 text-xs font-bold'

export const RequestCard = ({ r, km }) => (
  <Link to={`/requests/${r.id}`} className="flex items-center gap-4 rounded-3xl border border-brand/20 bg-white p-4">
    <span className="grid size-14 shrink-0 place-items-center rounded-full bg-brand font-display text-2xl text-white">{r.blood_group}</span>
    <span className="min-w-0 flex-1">
      <b className="block">{r.bags} bag{r.bags > 1 && 's'} · Needed {new Date(r.needed_by).toLocaleDateString('en-PH', { weekday: 'short', month: 'short', day: 'numeric' })}</b>
      <span className="block text-sm text-muted">{r.facility_name}{km && ` · ~${km} km`}</span>
      <span className="mt-1 flex flex-wrap gap-2">
        {r.status === 'receiving_responses' && <span className={`${chip} ${chipTone.verified}`}>✓ Verified</span>}
        <span className={`${chip} ${chipTone[r.status] ?? 'bg-stone-100 text-muted'}`}>{labels[r.status]}</span>
      </span>
    </span>
    <ChevronRight className="shrink-0 text-muted" />
  </Link>
)

const open = ['pending_review', 'verified', 'receiving_responses']
const timeLeft = (d) => {
  const hours = (new Date(d) - Date.now()) / 36e5
  if (hours < 0) return 'Past due'
  return hours <= 24 ? 'Due within 24 hours' : `${Math.ceil(hours / 24)} days left`
}
const panel = 'rounded-3xl border border-brand/15 bg-white p-5'

export default function Requests() {
  const { profile } = useAuth()
  const { list, error } = useRequests()
  const [filter, setFilter] = useState('All')
  const [search, setSearch] = useState('')
  const donor = profile.role === 'donor'
  const filters = {
    All: () => true,
    Open: (r) => open.includes(r.status),
    ...(donor ? { Responded: (r) => r.responded } : { Mine: (r) => r.mine }),
    Closed: (r) => !open.includes(r.status),
  }
  const shown = list?.filter((r) => filters[filter](r) && `${r.facility_name} ${r.blood_group}`.toLowerCase().includes(search.toLowerCase()))

  return (
    <div className="space-y-4 p-4 lg:p-6">
      <header className="flex flex-wrap items-center gap-3">
        <div className="min-w-48 flex-1">
          <h1 className="text-4xl">{donor ? 'Needs near me' : 'Requests'}</h1>
          <p className="text-muted">{donor ? 'Find someone you can help.' : 'Post and follow blood requests.'}</p>
        </div>
        {canRequest(profile) && <Link to="/requests/new" className="flex items-center gap-2 rounded-full bg-brand px-5 py-3 font-bold text-white shadow-lg"><Plus size={18} />Request blood</Link>}
      </header>
      <div className="flex flex-wrap items-center gap-3">
        <label className="flex min-w-56 flex-1 items-center gap-2 rounded-full border border-stone-300 bg-white px-4 py-2.5">
          <Search size={18} className="text-muted" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search facility or blood group" aria-label="Search facility or blood group" className="min-w-0 flex-1 outline-none" />
        </label>
        <div className="flex flex-wrap gap-1 rounded-full bg-brand-soft p-1">
          {Object.keys(filters).map((name) => <button key={name} aria-pressed={filter === name} onClick={() => setFilter(name)} className={`cursor-pointer rounded-full px-4 py-1.5 text-sm font-bold ${filter === name ? 'bg-brand text-white' : ''}`}>{name}</button>)}
        </div>
      </div>
      {error && <p className="text-brand">{error}</p>}
      {!list && !error && <p className="text-muted">Loading…</p>}
      {shown && !shown.length && (
        <div className={`${panel} py-12 text-center text-muted`}><Droplet size={36} className="mx-auto mb-2 text-brand" /><b className="block">No requests here</b>Open requests appear here once they are verified.</div>
      )}
      <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
        {shown?.map((r) => (
          <Link key={r.id} to={`/requests/${r.id}`} className={`${panel} space-y-4 transition hover:-translate-y-0.5 hover:shadow-lg`}>
            <div className="flex items-start gap-4">
              <span className="grid size-16 shrink-0 place-items-center rounded-2xl bg-brand font-display text-3xl text-white">{r.blood_group}</span>
              <span className="min-w-0 flex-1"><b className="block text-lg">{r.bags} bag{r.bags > 1 && 's'} needed</b><span className="block truncate text-muted">{r.facility_name}</span></span>
              <span className={`${chip} ${chipTone[r.status] ?? 'bg-stone-100 text-muted'}`}>{labels[r.status]}</span>
            </div>
            <p className="flex flex-wrap items-center justify-between gap-2 text-sm"><span className="flex items-center gap-2"><Calendar size={16} />{when(r.needed_by)}</span>{open.includes(r.status) && <b className="flex items-center gap-1 text-brand"><Clock size={16} />{timeLeft(r.needed_by)}</b>}</p>
            <p className="flex justify-between border-t border-brand/10 pt-3 text-sm"><span className="text-muted">{r.responses ?? 0} donor{r.responses !== 1 && 's'} responded</span><b className="text-brand">{r.responded ? 'You responded' : 'View details'} →</b></p>
          </Link>
        ))}
      </div>
    </div>
  )
}

const circle = 'grid size-12 cursor-pointer place-items-center rounded-full border border-brand/20 bg-white'

export function RequestDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { profile } = useAuth()
  const { list, error, setError, load } = useRequests()
  // Donors who said yes. Only the requester or a reviewer can see this list.
  const [responders, setResponders] = useState([])
  const loadResponders = () => api(`/requests/${id}/responders`).then(setResponders).catch(() => setResponders([]))
  useEffect(() => { loadResponders() }, [id])
  const mark = (donorId, status) => api(`/requests/${id}/responders/${donorId}`, { status })
    .then(() => { loadResponders(); load() })
    .catch((e) => setError(e.message))
  const donorStatus = { accepted: 'Coming', declined: 'Said no', cancelled: 'Cancelled', donated: 'Donated', no_show: 'Did not come' }

  // Ask the server for the chat, then go straight into it
  const openConversation = (path) => api(`/requests/${id}/${path}`, {})
    .then((c) => navigate(`/messages/${c.id}`))
    .catch((e) => setError(e.message))
  const message = (donorId) => openConversation(`responders/${donorId}/chat`)

  const r = list?.find((x) => x.id === id)
  if (!r) return <p className="p-6">{error || (list ? 'This request is not available.' : 'Loading…')}</p>

  const reviewer = profile.role === 'admin' || (profile.role === 'facility' && profile.status === 'active')
  const pending = r.status === 'pending_review'
  const isOpen = ['verified', 'receiving_responses'].includes(r.status)
  const at = stepOf[r.status] ?? -1
  const act = (path, body) => api(`/requests/${id}/${path}`, body).then(load).catch((e) => setError(e.message))
  function report() {
    const reason = window.prompt('Why are you reporting this request?')
    if (reason) api(`/requests/${id}/report`, { reason }).then(() => setError('Report sent')).catch((e) => setError(e.message))
  }
  const rows = [
    [MapPin, 'Facility', r.facility_name],
    [Calendar, 'Needed by', new Date(r.needed_by).toLocaleString('en-PH', { dateStyle: 'full', timeStyle: 'short' })],
    [ShieldCheck, 'Reviewed', r.reviewed_at ? `Verified ${when(r.reviewed_at)}` : 'Not yet verified'],
  ]

  return (
    <div className="space-y-4 p-4 lg:p-6">
      <header className="flex items-center gap-4">
        <button aria-label="Back" onClick={() => navigate('/requests')} className={circle}><ChevronLeft /></button>
        <h1 className="flex-1 text-3xl">Blood request</h1>
        {isOpen && r.mine && <Link to={`/requests/${id}/share`} aria-label="Share request" className={circle}><Share2 size={20} /></Link>}
      </header>
      {error && <p role="alert" className="rounded-xl bg-brand-soft p-3 font-bold text-brand">{error}</p>}
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[3fr_2fr]">
        <div className="space-y-4">
          <section className="flex flex-wrap items-center gap-5 rounded-3xl bg-gradient-to-br from-[#c01a29] to-[#6d0a13] p-6 text-white shadow-lg">
            <b className="grid size-28 shrink-0 place-items-center rounded-full bg-[#fff] font-display text-5xl text-[#b3121f]">{r.blood_group}</b>
            <div>
              <p className="font-display text-4xl uppercase">{r.bags} bag{r.bags > 1 && 's'} needed</p>
              <p>{r.facility_name}</p>
              <p className="mt-2 flex flex-wrap gap-2 text-sm font-bold"><span className="rounded-full bg-white/20 px-3 py-1">{labels[r.status]}</span>{open.includes(r.status) && <span className="rounded-full bg-white/20 px-3 py-1">{timeLeft(r.needed_by)}</span>}</p>
            </div>
          </section>
          <section className="divide-y divide-brand/10 rounded-3xl border border-brand/15 bg-white px-5">
            {rows.map(([Icon, label, value]) => (
              <p key={label} className="flex items-center gap-4 py-4">
                <Icon className="shrink-0 text-brand" />
                <span><span className="block text-sm text-muted">{label}</span><b>{value}</b></span>
              </p>
            ))}
          </section>
          {(r.donate_at || r.place_address) && (
            <section className={`${panel} space-y-3`}>
              <h2 className="text-lg font-bold">When and where to donate</h2>
              {r.donate_at && <p><span className="block text-sm text-muted">Donation time</span><b>{when(r.donate_at)}</b></p>}
              {r.place_address && <p><span className="block text-sm text-muted">Place</span><b>{r.facility_name}</b><br /><span>{r.place_address}</span></p>}
              {r.instructions && <p><span className="block text-sm text-muted">Notes</span>{r.instructions}</p>}
              {r.place_address && (
                <a target="_blank" rel="noreferrer" className="font-bold text-brand" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${r.facility_name} ${r.place_address}`)}`}>Open in Google Maps →</a>
              )}
              {r.responded && isOpen && <p className="font-bold text-green-800">You are booked. Please arrive at the time above.</p>}
            </section>
          )}
          <p className="flex gap-2 text-sm text-muted"><Info size={18} className="shrink-0" />Final eligibility is checked by the facility's health staff. DUGNAY does not make medical decisions.</p>
        </div>

        <div className="space-y-4">
          {at >= 0 && (
            <section className={panel}>
              <h2 className="mb-4 text-lg font-bold">Request status</h2>
              <ol>
                {steps.map(([step, text], i) => (
                  <li key={step} className="flex gap-3">
                    <span className="flex flex-col items-center">
                      <span className={`grid size-8 place-items-center rounded-full border-2 ${i <= at ? 'border-green-800 bg-green-800 text-white' : 'border-stone-300'}`}>{i <= at && <Check size={16} />}</span>
                      {i < steps.length - 1 && <span className={`h-6 w-0.5 ${i < at ? 'bg-green-800' : 'bg-stone-200'}`} />}
                    </span>
                    <span className={`pt-1 text-sm font-bold ${i <= at ? '' : 'text-muted'}`}>{text}{i === at && <span className="ml-2 text-xs text-green-800">Current</span>}</span>
                  </li>
                ))}
              </ol>
            </section>
          )}
          <section className={`${panel} space-y-3`}>
            <p><b className="block text-lg">{r.responses} donor{r.responses !== 1 && 's'} responded</b><span className="text-sm text-muted">Chats stay inside DUGNAY</span></p>
            {reviewer && pending && <button className="btn" onClick={() => act('status', { status: 'verified' })}>Verify request</button>}
            {isOpen && (
              <div className="flex gap-2">
                {profile.role === 'donor' && !r.responded && <button className="btn" onClick={() => act('respond', {})}>I can come</button>}
                {profile.role === 'donor' && r.responded && <button className={outline} onClick={() => window.confirm('Cancel your spot?') && act('cancel-response', {})}>Cancel my spot</button>}
                {profile.role === 'donor' && r.route === 'donor' && !r.responded && <button className={outline} onClick={() => window.confirm('Decline this request?') && act('decline', {})}>Decline</button>}
                {r.mine && <Link to={`/requests/${id}/share`} aria-label="Share QR code" className="grid min-h-14 w-14 shrink-0 place-items-center rounded-2xl border border-brand text-brand"><QrCode /></Link>}
              </div>
            )}
            {r.responded && <button className="btn" onClick={() => openConversation('chat')}>Open messages</button>}
            {r.mine && responders.filter((d) => ['accepted', 'donated'].includes(d.status)).map((d) => (
              <button key={d.donor_id} className="btn" onClick={() => message(d.donor_id)}>Message {d.name}</button>
            ))}
            {(reviewer || r.mine) && (pending || isOpen) && (
              <div className="flex gap-2">
                {isOpen && <button className={outline} onClick={() => act('status', { status: 'fulfilled' })}>Mark as done</button>}
                <button className={outline} onClick={() => window.confirm('Cancel this request?') && act('status', { status: 'cancelled' })}>Cancel request</button>
              </div>
            )}
            {profile.role === 'donor' && isOpen && <p className="flex justify-center gap-2 text-sm text-muted"><Lock size={16} />Your phone number stays private</p>}
          </section>
          {(r.mine || reviewer) && responders.length > 0 && (
            <section className={`${panel} space-y-3`}>
              <h2 className="text-lg font-bold">Donors</h2>
              {responders.map((d) => (
                <div key={d.donor_id} className="flex flex-wrap items-center gap-3 border-b border-brand/10 pb-3 last:border-0">
                  <span className="min-w-0 flex-1"><b className="block">{d.name}</b><span className="text-sm text-muted">{donorStatus[d.status]}</span></span>
                  {d.status === 'accepted' && (
                    <>
                      <button onClick={() => mark(d.donor_id, 'donated')} className="cursor-pointer rounded-2xl bg-brand px-4 py-2 font-bold text-white">Donated</button>
                      <button onClick={() => window.confirm(`Mark ${d.name} as did not come?`) && mark(d.donor_id, 'no_show')} className={`${outline} !flex-none px-4`}>Did not come</button>
                    </>
                  )}
                </div>
              ))}
            </section>
          )}
          {!r.mine && <button className="w-full cursor-pointer text-sm font-bold text-brand" onClick={report}>Report this request</button>}
        </div>
      </div>
    </div>
  )
}