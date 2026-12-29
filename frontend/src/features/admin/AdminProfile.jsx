import { useEffect, useState } from 'react'
import { api } from '../../lib/api'
import { supabase } from '../../lib/supabaseClient'
import { useAuth } from '../auth/AuthContext'
import { Card, solid } from './parts'

export default function AdminProfile() {
  const { profile } = useAuth()
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  useEffect(() => { supabase.auth.getUser().then(({ data }) => setEmail(data.user?.email ?? '')) }, [])

  async function saveName(e) {
    e.preventDefault()
    const { fullName } = Object.fromEntries(new FormData(e.target))
    try {
      await api('/auth/me', { fullName })
      location.reload()
    } catch (err) { setMessage(err.message) }
  }

  return (
    <>
      <section className="flex items-center gap-4 rounded-3xl bg-brand p-5 text-white">
        <span className="grid size-16 place-items-center rounded-full bg-white text-2xl font-bold text-brand">{profile.full_name[0]}</span>
        <p className="min-w-0 break-words"><b className="block text-xl">{profile.full_name}</b>Administrator<span className="block text-sm">{email}</span></p>
      </section>
      {message && <p role="status" className="rounded-xl bg-brand-soft p-3 font-bold">{message}</p>}
      <div className="max-w-2xl">
        <Card title="Edit details">
          <form onSubmit={saveName} className="space-y-3">
            <label className="block text-sm font-bold">Full name<input name="fullName" defaultValue={profile.full_name} required minLength={2} className="field mt-1 font-normal" /></label>
            <button className={solid}>Save changes</button>
          </form>
        </Card>
      </div>
    </>
  )
}
