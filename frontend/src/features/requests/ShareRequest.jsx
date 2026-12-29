import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { QRCodeCanvas } from 'qrcode.react'
import { api } from '../../lib/api'
import { requestQrHelp } from '../../lib/labels'
import { useAuth } from '../auth/AuthContext'
import { useRequests } from './Requests'
import { PageHeader, page } from '../../components/ui'

const Card = ({ r, children }) => (
  <section className="overflow-hidden rounded-3xl bg-white text-center shadow">
    <div className="bg-brand p-5 text-white">
      <p className="flex justify-between text-sm font-bold"><span className="tracking-widest">BLOOD NEEDED</span><span className="rounded-full bg-white px-3 py-1 text-green-800">✓ Verified</span></p>
      <b className="font-display text-6xl">{r.blood_group}</b>
      <p className="font-display text-3xl uppercase">{r.bags} bag{r.bags > 1 && 's'} needed</p>
      <p>{new Date(r.needed_by).toLocaleString('en-PH', { dateStyle: 'medium', timeStyle: 'short' })}</p>
      <p className="font-bold">{r.facility_name}</p>
    </div>
    <div className="p-5">{children}</div>
  </section>
)

// Only verified requests that are still open can be shared
const shareable = ['verified', 'receiving_responses']

export default function ShareRequest() {
  const { id } = useParams()
  const { list } = useRequests()
  const [note, setNote] = useState('')
  const r = list?.find((x) => x.id === id)
  if (!r) return <p className="p-6">Loading…</p>

  const url = `${location.origin}/r/${r.share_code}`
  const copy = () => navigator.clipboard.writeText(url).then(() => setNote('Link copied'))
  const share = () => (navigator.share ? navigator.share({ title: 'Blood needed', url }).catch(() => {}) : copy())
  function save() {
    const link = document.createElement('a')
    link.href = document.querySelector('canvas').toDataURL()
    link.download = `dugnay-${r.share_code}.png`
    link.click()
  }

  return (
    <div className={`${page} max-w-md`}>
      <PageHeader title="Share request" back />
      {shareable.includes(r.status) ? (
        <>
          <Card r={r}>
            <QRCodeCanvas value={url} size={220} marginSize={2} className="mx-auto" />
            <p className="mt-2 text-sm break-all">{url}</p>
          </Card>
          <p className="rounded-2xl bg-brand-soft p-4 text-sm font-bold text-brand">{requestQrHelp}</p>
          <div className="grid grid-cols-2 gap-3">
            <button onClick={copy} className="cursor-pointer rounded-2xl border border-brand bg-white py-4 font-bold text-brand">Copy link</button>
            <button onClick={share} className="btn">Share</button>
          </div>
          <button onClick={save} className="w-full cursor-pointer py-2 font-bold text-brand">Save QR as image</button>
        </>
      ) : (
        <section className="rounded-3xl border border-brand/15 bg-white p-6 text-center">
          <b className="block text-lg">{r.status === 'pending_review' ? 'Waiting for verification' : 'This request is closed'}</b>
          <p className="mt-1 text-sm text-muted">
            {r.status === 'pending_review'
              ? 'You can share the QR code after an admin or the hospital or blood center checks this request.'
              : 'Closed requests cannot be shared.'}
          </p>
        </section>
      )}
      <p className="text-sm text-muted">The card shows no phone numbers or patient details. Replies happen in private DUGNAY chat.</p>
      {note && <p role="status">{note}</p>}
    </div>
  )
}

// Public page shown after scanning the QR code
export function SharedRequest() {
  const { code } = useParams()
  const { profile, loading } = useAuth()
  const [r, setR] = useState(null)
  const [error, setError] = useState('')
  useEffect(() => { api(`/share/${code}`).then(setR).catch((e) => setError(e.message)) }, [code])
  if (!r) return <p className="p-6">{error || 'Loading…'}</p>

  return (
    <main className="mx-auto max-w-md p-4">
      <Card r={r}>
        <Link to={`/requests/${r.id}`} className="btn block">
          {profile ? 'Respond in DUGNAY' : loading ? 'Checking…' : 'Sign in to respond'}
        </Link>
        {!profile && !loading && (
          <p className="mt-3 text-sm text-muted">You need a DUGNAY account to reply. After you sign in, you will go back to this request.</p>
        )}
      </Card>
    </main>
  )
}
