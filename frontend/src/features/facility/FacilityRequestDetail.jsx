import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { QRCodeCanvas } from 'qrcode.react'
import { Check, ChevronLeft } from 'lucide-react'
import { api } from '../../lib/api'
import { requestQrHelp, statusLabel } from '../../lib/labels'

const steps = [['pending_review', 'Waiting for check'], ['verified', 'Open'], ['fulfilled', 'Done']]
const stepOf = { pending_review: 0, verified: 1, receiving_responses: 1, fulfilled: 2 }
const when = (d) => new Date(d).toLocaleString('en-PH', { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })
const panel = 'rounded-3xl border border-brand/15 bg-white p-5'
const outline = 'flex-1 cursor-pointer rounded-2xl border border-brand bg-white py-3 font-bold text-brand'

export default function FacilityRequestDetail() {
  const { id } = useParams()
  const [r, setR] = useState(null)
  const [loaded, setLoaded] = useState(false)
  const [message, setMessage] = useState('')

  // The request list is the only source of request details, so look it up there
  const load = () => api('/requests')
    .then((list) => { setR(list.find((x) => x.id === id) ?? null); setLoaded(true) })
    .catch((e) => { setMessage(e.message); setLoaded(true) })
  useEffect(() => { load() }, [id])

  // Donors who said yes, so the hospital can mark who came
  const [donors, setDonors] = useState([])
  const loadDonors = () => api(`/requests/${id}/responders`).then(setDonors).catch(() => setDonors([]))
  useEffect(() => { loadDonors() }, [id])
  const markDonor = (donorId, status) => api(`/requests/${id}/responders/${donorId}`, { status })
    .then(() => { setMessage(''); loadDonors(); load() })
    .catch((e) => setMessage(e.message))
  const donorStatus = { accepted: 'Coming', declined: 'Said no', cancelled: 'Cancelled', donated: 'Donated', no_show: 'Did not come' }

  if (!r) {
    return (
      <div className="space-y-4 p-6">
        <Link to="/facility/requests" className="font-bold text-brand">← Back to requests</Link>
        <p className="text-muted">{loaded ? (message || 'This request is not available.') : 'Loading…'}</p>
      </div>
    )
  }

  const at = stepOf[r.status] ?? -1
  const open = ['verified', 'receiving_responses'].includes(r.status)
  const pending = r.status === 'pending_review'
  const active = pending || open
  const url = `${location.origin}/r/${r.share_code}`
  const act = (status) => api(`/requests/${id}/status`, { status })
    .then(() => { setMessage(''); load() })
    .catch((e) => setMessage(e.message))
  const copy = () => navigator.clipboard.writeText(url).then(() => setMessage('Link copied'))

  return (
    <div className="mx-auto max-w-3xl space-y-4 p-4 lg:p-6">
      <header className="flex items-center gap-4">
        <Link to="/facility/requests" aria-label="Back" className="grid size-12 place-items-center rounded-full border border-brand/20 bg-white"><ChevronLeft /></Link>
        <h1 className="text-3xl">Blood request</h1>
      </header>

      <section className="rounded-3xl bg-gradient-to-br from-[#c01a29] to-[#6d0a13] p-6 text-white shadow-lg">
        <p className="font-display text-6xl">{r.blood_group}</p>
        <p className="font-display text-3xl uppercase">{r.bags} bag{r.bags > 1 && 's'} needed</p>
        <p>{r.facility_name}</p>
        <p className="mt-3"><span className="rounded-full bg-white/20 px-3 py-1 text-sm font-bold">{statusLabel[r.status]}</span></p>
      </section>

      <section className={`${panel} space-y-2 text-sm`}>
        <p><span className="text-muted">Needed by:</span> <b>{when(r.needed_by)}</b></p>
        <p><span className="text-muted">Donors who responded:</span> <b>{r.responses ?? 0}</b></p>
        <p><span className="text-muted">Checked:</span> <b>{r.reviewed_at ? `Verified ${when(r.reviewed_at)}` : 'Not yet'}</b></p>
      </section>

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
        <h2 className="text-lg font-bold">What you can do</h2>
        {r.reviewable && pending && (
          <>
            <p className="text-sm text-muted">Verify this only if the request is genuine and your hospital or blood center needs it.</p>
            <button className="btn" onClick={() => act('verified')}>Verify request</button>
          </>
        )}
        {!r.reviewable && !r.mine && active && (
          <p className="text-sm text-muted">Only the hospital or blood center this request is for can verify it.</p>
        )}
        {(r.reviewable || r.mine) && active && (
          <div className="flex gap-2">
            {open && <button className={outline} onClick={() => act('fulfilled')}>Mark as done</button>}
            <button className={outline} onClick={() => window.confirm('Cancel this request?') && act('cancelled')}>Cancel request</button>
          </div>
        )}
        {!active && <p className="text-sm text-muted">This request is closed.</p>}
      </section>

      {r.mine && open && (
        <section className={`${panel} space-y-3 text-center`}>
          <h2 className="text-lg font-bold">Share this request</h2>
          <QRCodeCanvas value={url} size={200} marginSize={2} className="mx-auto" />
          <p className="text-sm text-muted">{requestQrHelp}</p>
          <button className="btn" onClick={copy}>Copy link</button>
        </section>
      )}

      {donors.length > 0 && (
        <section className={`${panel} space-y-3`}>
          <h2 className="text-lg font-bold">Donors</h2>
          {donors.map((d) => (
            <div key={d.donor_id} className="flex flex-wrap items-center gap-3 border-b border-brand/10 pb-3 last:border-0">
              <span className="min-w-0 flex-1"><b className="block">{d.name}</b><span className="text-sm text-muted">{donorStatus[d.status]}</span></span>
              {d.status === 'accepted' && (
                <>
                  <button onClick={() => markDonor(d.donor_id, 'donated')} className="cursor-pointer rounded-2xl bg-brand px-4 py-2 font-bold text-white">Donated</button>
                  <button onClick={() => window.confirm(`Mark ${d.name} as did not come?`) && markDonor(d.donor_id, 'no_show')} className={`${outline} !flex-none px-4`}>Did not come</button>
                </>
              )}
            </div>
          ))}
        </section>
      )}

      {message && <p role="status" className="font-bold text-brand">{message}</p>}
    </div>
  )
}
