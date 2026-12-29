import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import AuthShell from '../../components/AuthShell'
import { api } from '../../lib/api'
import { supabase } from '../../lib/supabaseClient'

const roles = ['donor', 'requester', 'facility']
const groups = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-']

export default function Register() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const [role, setRole] = useState(roles.includes(params.get('role')) ? params.get('role') : 'donor')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    const form = Object.fromEntries(new FormData(e.target))
    setBusy(true)
    setError('')
    try {
      await api('/auth/register', { ...form, role, consent: form.consent === 'on' })
      const { error } = await supabase.auth.signInWithPassword({ email: form.email, password: form.password })
      if (error) throw error
      navigate('/home')
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <AuthShell title="Create account">
      <div className="mb-4 grid grid-cols-3 gap-2">
        {roles.map((r) => (
          <button key={r} type="button" onClick={() => setRole(r)} aria-pressed={role === r}
            className={`rounded-xl border py-3 font-bold capitalize ${role === r ? 'border-brand bg-brand text-white' : 'border-brand/20 bg-white'}`}>
            {r}
          </button>
        ))}
      </div>
      <form onSubmit={submit} className="space-y-3">
        <input name="fullName" required aria-label="Full name" placeholder="Full name" className="field" />
        {role === 'facility' && (
          <input name="facilityName" required aria-label="Facility name" placeholder="Facility name" className="field" />
        )}
        {role === 'donor' && (
          <select name="bloodGroup" required defaultValue="" aria-label="Blood group" className="field">
            <option value="" disabled>Blood group</option>
            {groups.map((g) => <option key={g}>{g}</option>)}
          </select>
        )}
        <input name="email" type="email" required aria-label="Email" placeholder="Email" className="field" />
        <input name="password" type="password" required minLength={8} aria-label="Password" placeholder="Password (8+ characters)" className="field" />
        <label className="flex gap-3 rounded-2xl bg-brand-soft p-4 text-sm">
          <input name="consent" type="checkbox" required className="accent-brand" />
          I agree that DUGNAY may store my details, including blood group if given, to coordinate blood donation.
        </label>
        {error && <p role="alert" className="text-brand">{error}</p>}
        <button disabled={busy} className="btn">{busy ? 'Creating account…' : 'Create account'}</button>
      </form>
      <p className="mt-4 text-center">Have an account? <Link to="/login" className="font-bold text-brand">Sign in</Link></p>
    </AuthShell>
  )
}
