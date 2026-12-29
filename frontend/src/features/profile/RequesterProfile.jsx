import { useState } from 'react'
import { Link } from 'react-router'
import { Droplet, Plus } from 'lucide-react'
import { useAuth } from '../auth/AuthContext'
import { useRequests, canRequest } from '../requests/Requests'
import ProfileShell, { card } from './ProfileShell'

const active = ['pending_review', 'verified', 'receiving_responses']
const filters = { All: () => true, Active: (s) => active.includes(s), Fulfilled: (s) => s === 'fulfilled', Closed: (s) => s === 'cancelled' || s === 'expired' }
const looks = {
  pending_review: ['Pending review', 'border-l-amber-600', 'bg-amber-50 text-amber-800'],
  verified: ['Verified', 'border-l-green-800', 'bg-green-50 text-green-800'],
  receiving_responses: ['Receiving responses', 'border-l-blue-700', 'bg-blue-50 text-blue-800'],
  fulfilled: ['Fulfilled', 'border-l-green-800', 'bg-green-50 text-green-800'],
  cancelled: ['Cancelled', 'border-l-stone-400', 'bg-stone-100 text-muted'],
  expired: ['Expired', 'border-l-stone-400', 'bg-stone-100 text-muted'],
}
const steps = [['Submit', 'Group, bags and date'], ['Review', 'Checked before it shows'], ['Responses', 'Chat with donors'], ['Fulfilled', 'Close the request']]

export default function RequesterProfile() {
  const { profile } = useAuth()
  const { list } = useRequests()
  const [filter, setFilter] = useState('All')
  const mine = list?.filter((r) => r.mine) ?? []
  const count = (name) => (list ? mine.filter((r) => filters[name](r.status)).length : '–')
  const shown = mine.filter((r) => filters[filter](r.status))
  const running = mine.filter((r) => active.includes(r.status)).length

  return (
    <ProfileShell
      subtitle="Your requests and account in one place"
      action={canRequest(profile) && <Link to="/requests/new" className="flex items-center gap-2 rounded-full bg-brand px-5 py-3 font-bold text-white shadow-lg"><Plus size={18} />Request blood</Link>}
      stats={[[count('All'), 'Total'], [count('Active'), 'Active', 'text-blue-800'], [count('Fulfilled'), 'Fulfilled', 'text-green-800']]}
    >
      <section className="rounded-3xl bg-gradient-to-br from-[#b3121f] to-[#5c0810] p-6 text-white">
        <h2 className="text-xl font-bold">{running ? `${running} active request${running > 1 ? 's' : ''}` : 'No active request'}</h2>
        <p className="mb-4">{running ? 'Here is how a request moves forward.' : 'Here is what happens when you post one.'}</p>
        <ol className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {steps.map(([title, text], i) => <li key={title}><span className="mb-2 grid size-8 place-items-center rounded-full bg-white/20 font-bold">{i + 1}</span><b className="block">{title}</b><span className="text-sm">{text}</span></li>)}
        </ol>
      </section>

      <section className={`${card} space-y-3`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold">My requests</h2>
          <div className="flex flex-wrap gap-1 rounded-full bg-brand-soft p-1">
            {Object.keys(filters).map((name) => <button key={name} aria-pressed={filter === name} onClick={() => setFilter(name)} className={`cursor-pointer rounded-full px-3 py-1 text-sm font-bold ${filter === name ? 'bg-brand text-white' : ''}`}>{name}</button>)}
          </div>
        </div>
        {!list && <p className="text-muted">Loading…</p>}
        {list && !shown.length && <p className="py-6 text-center text-muted"><Droplet className="mx-auto mb-2 text-brand" />{filter === 'All' ? 'You have no requests yet.' : `No ${filter.toLowerCase()} requests.`}</p>}
        {shown.map((r) => {
          const [label, edge, chip] = looks[r.status]
          return (
            <Link key={r.id} to={`/requests/${r.id}`} className={`flex flex-wrap items-center gap-4 rounded-3xl border border-l-6 border-brand/15 p-4 ${edge}`}>
              <span className="grid size-14 place-items-center rounded-full bg-brand font-display text-2xl text-white">{r.blood_group}</span>
              <span className="min-w-36 flex-1"><b className="block">{r.bags} bag{r.bags > 1 && 's'} · {r.facility_name}</b><span className="text-muted">Needed {new Date(r.needed_by).toLocaleDateString('en-PH', { weekday: 'short', month: 'short', day: 'numeric' })}</span></span>
              <span className={`rounded-full px-3 py-1 text-xs font-bold ${chip}`}>{label}</span>
              <span className="font-bold text-brand">View</span>
            </Link>
          )
        })}
      </section>
    </ProfileShell>
  )
}
