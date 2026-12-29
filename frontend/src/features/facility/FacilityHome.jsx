import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { api } from '../../lib/api'
import { useAuth } from '../auth/AuthContext'

const panel = 'rounded-3xl border border-brand/15 bg-white p-5'
const open = ['verified', 'receiving_responses']

export default function FacilityHome() {
  const { profile } = useAuth()
  const [requests, setRequests] = useState(null)
  const [drives, setDrives] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api('/requests').then(setRequests).catch((e) => setError(e.message))
    api('/drives').then(setDrives).catch(() => setDrives([]))
  }, [])

  const first = profile.full_name.split(' ')[0]
  const waiting = profile.status === 'pending'
  const toCheck = requests?.filter((r) => r.reviewable && r.status === 'pending_review') ?? []
  const openNow = requests?.filter((r) => open.includes(r.status)).length ?? 0
  // Drives you posted include a check-in code; other drives do not
  const yourDrives = drives?.filter((d) => d.code).length ?? 0

  return (
    <div className="mx-auto max-w-3xl space-y-5 p-4 lg:p-6">
      <header>
        <p className="text-sm text-muted">Hospital or blood center</p>
        <h1 className="text-4xl">Hi, {first}</h1>
      </header>

      {waiting ? (
        <p role="status" className="rounded-2xl bg-amber-50 p-4 text-sm font-bold text-amber-800">
          Your account is waiting for admin approval. After approval you can check requests and post drives here.
        </p>
      ) : (
        <>
          <section className="grid grid-cols-3 gap-3">
            <Link to="/facility/requests" className={`${panel} text-center`}>
              <b className="block font-display text-4xl text-brand">{toCheck.length}</b><span className="text-sm text-muted">To check</span>
            </Link>
            <Link to="/facility/requests" className={`${panel} text-center`}>
              <b className="block font-display text-4xl text-brand">{openNow}</b><span className="text-sm text-muted">Open now</span>
            </Link>
            <Link to="/facility/drives" className={`${panel} text-center`}>
              <b className="block font-display text-4xl text-brand">{yourDrives}</b><span className="text-sm text-muted">Your drives</span>
            </Link>
          </section>

          <section className={`${panel} space-y-3`}>
            <h2 className="text-lg font-bold">Waiting for your check</h2>
            {error && <p className="text-brand">{error}</p>}
            {requests && !toCheck.length && <p className="text-muted">Nothing is waiting for you right now.</p>}
            {toCheck.map((r) => (
              <Link key={r.id} to={`/facility/requests/${r.id}`} className="flex items-center gap-3 rounded-2xl border border-brand/15 p-3">
                <span className="grid size-12 shrink-0 place-items-center rounded-full bg-brand font-display text-xl text-white">{r.blood_group}</span>
                <span className="min-w-0 flex-1">
                  <b className="block">{r.bags} bag{r.bags > 1 && 's'} needed</b>
                  <span className="block truncate text-sm text-muted">{r.facility_name}</span>
                </span>
                <span className="font-bold text-brand">Check</span>
              </Link>
            ))}
          </section>

          <section className="grid gap-3 sm:grid-cols-2">
            <Link to="/facility/drives" className={`${panel} font-bold text-brand`}>Post a donation drive →</Link>
            <Link to="/facility/requests" className={`${panel} font-bold text-brand`}>See all requests →</Link>
          </section>
        </>
      )}
    </div>
  )
}
