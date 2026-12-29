import { useState } from 'react'
import { api } from '../../lib/api'
import { useAuth } from '../auth/AuthContext'
import { RequestCard, useRequests } from '../requests/Requests'

export default function EditDetails() {
  const { profile } = useAuth()
  const { list } = useRequests()
  const [error, setError] = useState('')

  async function save(e) {
    e.preventDefault()
    const { fullName, bloodGroup } = Object.fromEntries(new FormData(e.target))
    try {
      await api('/auth/me', { fullName, bloodGroup: bloodGroup || undefined })
      location.reload()
    } catch (err) { setError(err.message) }
  }

  return (
    <>
      {profile.role !== 'donor' && (
        <section className="space-y-2">
          <h2 className="text-lg font-bold">My requests</h2>
          {list?.filter((r) => r.mine).map((r) => <RequestCard key={r.id} r={r} />)}
        </section>
      )}
      <form onSubmit={save} className="space-y-2 rounded-3xl border border-brand/15 bg-white p-5">
        <h2 className="text-lg font-bold">Edit details</h2>
        <input name="fullName" defaultValue={profile.full_name} required minLength={2} aria-label="Full name" className="field" />
        {profile.role === 'donor' && (
          <select name="bloodGroup" defaultValue="" aria-label="Blood group" className="field">
            <option value="">Keep my blood group</option>
            {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map((g) => <option key={g}>{g}</option>)}
          </select>
        )}
        {error && <p role="alert" className="text-brand">{error}</p>}
        <button className="btn">Save changes</button>
      </form>
    </>
  )
}
