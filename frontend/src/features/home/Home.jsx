import { useEffect, useState } from 'react'
import { Link, Navigate, useOutletContext } from 'react-router'
import { CalendarDays, ChevronDown, ClipboardList, Clock, Droplet, Map as MapIcon, MessageCircle } from 'lucide-react'
import { api } from '../../lib/api'
import { useAuth } from '../auth/AuthContext'
import { glossary, roleLabel } from '../../lib/labels'
import { homePath } from '../../lib/homePath'
import { RequestCard, useRequests } from '../requests/Requests'

// The main jobs for each role, in plain words. The first one is highlighted.
const actions = {
  donor: [
    ['/map', 'Blood needed near me', 'See open requests and donors on the map.', MapIcon],
    ['/profile', 'My availability', 'Choose when you can be contacted.', Clock],
    ['/drives', 'Donation drives', 'See upcoming drives and say you are interested.', CalendarDays],
    ['/messages', 'Messages', 'Chat privately about a request.', MessageCircle],
  ],
  requester: [
    ['/requests/new', 'Ask for blood', 'Ask a hospital or blood center, or one donor directly.', Droplet],
    ['/requests', 'Requests', 'See open requests, and track the ones you posted.', ClipboardList],
    ['/messages', 'Messages', 'Chat privately with donors who replied.', MessageCircle],
    ['/map', 'Find donors', 'See donors near you on the map.', MapIcon],
  ],
}

const guide = {
  donor: [
    ['Set yourself Available', 'Do this on your profile so people can reach you.'],
    ['Tap “I can come”', 'Pick a request you can help with, then chat with the requester.'],
    ['Go and donate', 'The hospital’s staff check whether you can donate on the day.'],
  ],
  requester: [
    ['Send your request', 'Add the blood group, bags, facility and time needed.'],
    ['Wait for the check', 'A request to a hospital or blood center stays hidden until checked. Asking one donor skips this.'],
    ['Arrange and finish', 'Chat with donors, then tap “Mark as done” once you have the blood.'],
  ],
}

const part = (d, options) => new Date(d).toLocaleString('en-PH', options)
const dateOf = (a) => a.donate_at ?? a.needed_by
const mapsUrl = (a) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${a.facility_name} ${a.place_address ?? ''}`)}`
const panel = 'rounded-3xl border border-brand/15 bg-white p-5'

const active = ['pending_review', 'verified', 'receiving_responses']

// The requester's own requests, active ones first
function YourRequests() {
  const { list, error } = useRequests()
  const mine = (list?.filter((r) => r.mine) ?? []).sort((a, b) => active.includes(b.status) - active.includes(a.status))

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold">Your requests{mine.length > 0 && ` (${mine.length})`}</h2>
        {mine.length > 0 && <Link to="/requests" className="text-sm font-bold text-brand">See all</Link>}
      </div>
      {error && <p className="text-brand">{error}</p>}
      {!list && !error && <p className="text-muted">Loading…</p>}
      {list && !mine.length && (
        <div className="rounded-3xl border border-dashed border-brand/30 p-5 text-center">
          <p className="font-bold">No requests yet</p>
          <Link to="/requests/new" className="text-sm font-bold text-brand underline">Ask for blood</Link>
        </div>
      )}
      {mine.slice(0, 3).map((r) => <RequestCard key={r.id} r={r} />)}
    </section>
  )
}

export default function Home() {
  const { profile } = useAuth()
  const { unread = 0 } = useOutletContext() ?? {}
  const donor = profile.role === 'donor'
  const [appointments, setAppointments] = useState(null)

  // Hooks come before any early return
  useEffect(() => {
    if (donor) api('/donor/appointments').then(setAppointments).catch(() => {})
  }, [donor])

  if (profile.role === 'admin' || profile.role === 'facility') return <Navigate to={homePath(profile.role)} replace />

  const firstName = profile.full_name.split(' ')[0]
  const upcoming = [...(appointments ?? [])].sort((a, b) => new Date(dateOf(a)) - new Date(dateOf(b)))

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-4 lg:p-8">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-4xl">Hi, {firstName}</h1>
          <p className="text-muted">What would you like to do?</p>
        </div>
        <span className="rounded-full bg-brand-soft px-4 py-1.5 text-sm font-bold text-brand">Signed in as {roleLabel[profile.role]}</span>
      </header>

      <div className="grid items-start gap-6 lg:grid-cols-[3fr_2fr]">
        <div className="space-y-6">
          <section className="grid grid-cols-2 gap-3">
            {(actions[profile.role] ?? []).map(([to, title, text, Icon], i) => (
              <Link key={to} to={to} className={`flex flex-col gap-3 rounded-3xl border p-5 transition ${i === 0 ? 'border-brand bg-brand text-white hover:bg-[#7c0a16]' : 'border-brand/15 bg-white hover:border-brand'}`}>
                <span className="flex items-center justify-between gap-2">
                  <span className={`grid size-12 place-items-center rounded-2xl ${i === 0 ? 'bg-white/20' : 'bg-brand-soft text-brand'}`}><Icon size={24} /></span>
                  {to === '/messages' && unread > 0 && <span className="rounded-full bg-brand px-2.5 py-1 text-xs font-bold text-white">{unread} new</span>}
                </span>
                <span>
                  <b className="block text-lg leading-tight">{title}</b>
                  <span className={`text-sm ${i === 0 ? 'text-white/90' : 'text-muted'}`}>{text}</span>
                </span>
              </Link>
            ))}
          </section>

          {profile.role === 'requester' && <YourRequests />}

          {donor && appointments && (
            <section className="space-y-3">
              <div>
                <h2 className="text-lg font-bold">Your donations{upcoming.length > 0 && ` (${upcoming.length})`}</h2>
                {upcoming.length > 0 && <p className="text-sm text-muted">The hospital's staff will check whether you can donate on the day.</p>}
              </div>
              {upcoming.length === 0 && (
                <div className="rounded-3xl border border-dashed border-brand/30 p-5 text-center">
                  <p className="font-bold">No donation scheduled yet</p>
                  <Link to="/map" className="text-sm font-bold text-brand underline">Find a request near you</Link>
                </div>
              )}
              {upcoming.map((a, i) => (
                <article key={a.id} className={`flex flex-wrap items-center gap-4 rounded-3xl bg-white p-4 ${i === 0 ? 'border-2 border-brand' : 'border border-brand/15'}`}>
                  <p className="w-20 shrink-0 rounded-2xl bg-brand-soft py-2 text-center text-sm font-bold text-brand">
                    {part(dateOf(a), { weekday: 'short' })}
                    <b className="block font-display text-4xl leading-none">{part(dateOf(a), { day: 'numeric' })}</b>
                    {part(dateOf(a), { month: 'short' })}
                  </p>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-brand">{i === 0 && 'Next: '}{part(dateOf(a), { hour: 'numeric', minute: '2-digit' })}</p>
                    <b className="block text-lg">{a.facility_name}</b>
                    {a.place_address && <p className="text-sm text-muted">{a.place_address}</p>}
                    {a.instructions && <p className="text-sm">{a.instructions}</p>}
                  </div>
                  <div className="flex w-full gap-2 sm:w-auto">
                    <a href={mapsUrl(a)} target="_blank" rel="noreferrer" className="flex-1 rounded-xl border border-brand px-4 py-2.5 text-center text-sm font-bold text-brand">Directions</a>
                    <Link to={`/requests/${a.id}`} className="flex-1 rounded-xl bg-brand px-4 py-2.5 text-center text-sm font-bold text-white">Details</Link>
                  </div>
                </article>
              ))}
            </section>
          )}
        </div>

        <aside className="space-y-4">
          <section className={panel}>
            <h2 className="mb-4 text-lg font-bold">How it works</h2>
            <ol>
              {(guide[profile.role] ?? []).map(([title, text], i, all) => (
                <li key={title} className="relative flex gap-3 pb-4 last:pb-0">
                  {i < all.length - 1 && <span aria-hidden="true" className="absolute top-8 bottom-0 left-4 w-px bg-brand/25" />}
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand text-sm font-bold text-white">{i + 1}</span>
                  <div>
                    <b className="block">{title}</b>
                    <p className="text-sm text-muted">{text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section className={panel}>
            <h2 className="mb-2 text-lg font-bold">What the words mean</h2>
            {glossary.map(([term, meaning]) => (
              <details key={term} className="group border-t border-brand/10 py-3">
                <summary className="flex cursor-pointer list-none items-center justify-between font-bold">{term}<ChevronDown size={18} className="text-brand transition group-open:rotate-180" /></summary>
                <p className="mt-1 text-sm text-muted">{meaning}</p>
              </details>
            ))}
          </section>
        </aside>
      </div>
    </div>
  )
}