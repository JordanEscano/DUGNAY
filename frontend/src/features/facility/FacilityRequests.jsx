import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { ChevronRight, Plus } from 'lucide-react'
import { api } from '../../lib/api'
import { statusLabel, statusTone } from '../../lib/labels'
import { useAuth } from '../auth/AuthContext'

const open = ['pending_review', 'verified', 'receiving_responses']
const chip = 'rounded-full px-3 py-1 text-xs font-bold'
const filterNames = ['To check', 'Open', 'Ours', 'Closed']
const filters = {
  'To check': (r) => r.reviewable && r.status === 'pending_review',
  Open: (r) => ['verified', 'receiving_responses'].includes(r.status),
  Ours: (r) => r.mine,
  Closed: (r) => !open.includes(r.status),
}
const day = (d) => new Date(d).toLocaleDateString('en-PH', { weekday: 'short', month: 'short', day: 'numeric' })

export default function FacilityRequests() {
  const { profile } = useAuth()
  const [list, setList] = useState(null)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('To check')
  const [search, setSearch] = useState('')

  useEffect(() => { api('/requests').then(setList).catch((e) => setError(e.message)) }, [])

  const shown = list?.filter((r) => filters[filter](r) && `${r.facility_name} ${r.blood_group}`.toLowerCase().includes(search.toLowerCase()))

  return (
    <div className="space-y-4 p-4 lg:p-6">
      <header className="flex flex-wrap items-center gap-3">
        <div className="min-w-48 flex-1">
          <h1 className="text-4xl">Requests</h1>
          <p className="text-muted">Check requests for your hospital or blood center.</p>
        </div>
        {profile.status === 'active' && (
          <Link to="/requests/new" className="flex items-center gap-2 rounded-full bg-brand px-5 py-3 font-bold text-white shadow-lg"><Plus size={18} />Ask for blood</Link>
        )}
      </header>

      <div className="flex flex-wrap items-center gap-3">
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search facility or blood group" aria-label="Search facility or blood group" className="min-w-56 flex-1 rounded-full border border-stone-300 bg-white px-4 py-2.5 outline-none" />
        <div className="flex flex-wrap gap-1 rounded-full bg-brand-soft p-1">
          {filterNames.map((name) => (
            <button key={name} aria-pressed={filter === name} onClick={() => setFilter(name)} className={`cursor-pointer rounded-full px-4 py-1.5 text-sm font-bold ${filter === name ? 'bg-brand text-white' : ''}`}>{name}</button>
          ))}
        </div>
      </div>

      {error && <p className="text-brand">{error}</p>}
      {!list && !error && <p className="text-muted">Loading…</p>}
      {list && !shown.length && <p className="rounded-3xl border border-brand/15 bg-white p-8 text-center text-muted">Nothing here.</p>}

      <div className="grid gap-3 md:grid-cols-2">
        {shown?.map((r) => (
          <Link key={r.id} to={`/facility/requests/${r.id}`} className="flex items-center gap-4 rounded-3xl border border-brand/15 bg-white p-4">
            <span className="grid size-14 shrink-0 place-items-center rounded-full bg-brand font-display text-2xl text-white">{r.blood_group}</span>
            <span className="min-w-0 flex-1">
              <b className="block">{r.bags} bag{r.bags > 1 && 's'} · Needed {day(r.needed_by)}</b>
              <span className="block truncate text-sm text-muted">{r.facility_name}{r.reviewable && ' · Your hospital'}</span>
              <span className="mt-1 flex flex-wrap gap-2">
                <span className={`${chip} ${statusTone[r.status] ?? 'bg-stone-100 text-muted'}`}>{statusLabel[r.status]}</span>
                <span className="text-xs text-muted">{r.responses ?? 0} donor{r.responses !== 1 && 's'} responded</span>
              </span>
            </span>
            <ChevronRight className="shrink-0 text-muted" />
          </Link>
        ))}
      </div>
    </div>
  )
}