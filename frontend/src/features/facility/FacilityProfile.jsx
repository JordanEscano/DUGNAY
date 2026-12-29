import { useEffect, useState } from 'react'
import { api } from '../../lib/api'
import { supabase } from '../../lib/supabaseClient'
import { roleLabel } from '../../lib/labels'
import { useAuth } from '../auth/AuthContext'

const panel = 'rounded-3xl border border-brand/15 bg-white p-5'
const field = 'h-11 w-full rounded-xl border border-stone-300 bg-white px-3 outline-none focus:border-brand'
const statusText = { active: 'Approved', pending: 'Waiting for admin approval', suspended: 'Suspended' }

export default function FacilityProfile() {
  const { profile, signOut } = useAuth()
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => { supabase.auth.getUser().then(({ data }) => setEmail(data.user?.email ?? '')) }, [])

  async function save(e) {
    e.preventDefault()
    const { fullName } = Object.fromEntries(new FormData(e.target))
    try {
      await api('/auth/me', { fullName })
      location.reload()
    } catch (err) { setMessage(err.message) }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-4 p-4 lg:p-6">
      <header><h1 className="text-4xl">Profile</h1></header>

      <section className={panel}>
        <p className="text-sm text-muted">{roleLabel.facility}</p>
        <b className="block text-2xl break-words">{profile.full_name}</b>
        <p className="text-sm">{email}</p>
        <p className="mt-2 inline-block rounded-full bg-brand-soft px-3 py-1 text-xs font-bold text-brand">{statusText[profile.status]}</p>
      </section>

      <form onSubmit={save} className={`${panel} space-y-3`}>
        <h2 className="text-lg font-bold">Contact name</h2>
        <input name="fullName" required minLength={2} defaultValue={profile.full_name} aria-label="Contact name" className={field} />
        <button className="btn">Save name</button>
        {message && <p role="alert" className="text-brand">{message}</p>}
      </form>

      <button onClick={signOut} className="w-full cursor-pointer rounded-2xl border border-brand py-3 font-bold text-brand">Sign out</button>
    </div>
  )
}
