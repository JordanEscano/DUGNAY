import { useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router'
import { Droplet, Search, ShieldCheck } from 'lucide-react'
import AuthShell from '../../components/AuthShell'
import { supabase } from '../../lib/supabaseClient'
import { homePath } from '../../lib/homePath'
import { useAuth } from './AuthContext'

const joinAs = [
  ['donor', 'I want to donate', 'Give blood', Droplet],
  ['requester', 'I need blood', 'Ask for a donor', Search],
  ['facility', 'Hospital or blood center', 'Needs approval', ShieldCheck],
]

export default function Login() {
  const { profile, error: profileError } = useAuth()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const { state } = useLocation()

  if (profile) return <Navigate to={state?.from ?? homePath(profile.role)} replace />

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    const { email, password, remember } = Object.fromEntries(new FormData(e.target))
    if (remember) localStorage.removeItem('dugnay-forget')
    else localStorage.setItem('dugnay-forget', '1')
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    setError(error?.message ?? '')
    setBusy(false)
  }

  return (
    <AuthShell title="Welcome back">
      <p className="mb-5 text-muted">Sign in to find donors, track requests and chat privately.</p>
      <form onSubmit={submit} className="space-y-4">
        <label className="block font-bold">Email
          <input name="email" type="email" required placeholder="you@example.com" className="field mt-2 font-normal" />
        </label>
        <label className="block font-bold">Password
          <input name="password" type="password" required placeholder="Enter your password" className="field mt-2 font-normal" />
        </label>
        <div className="flex items-center justify-between">
          <label className="flex items-center gap-3"><input type="checkbox" name="remember" className="size-5 accent-brand" />Remember me</label>
          <Link to="/forgot-password" className="font-bold text-brand">Forgot password?</Link>
        </div>
        {(error || profileError) && <p role="alert" className="text-brand">{error || profileError}</p>}
        <button disabled={busy} className="btn">{busy ? 'Signing in…' : 'Sign in'}</button>
      </form>
      <p className="my-5 flex items-center gap-3 text-muted before:h-px before:flex-1 before:bg-stone-200 after:h-px after:flex-1 after:bg-stone-200">New here? Join as</p>
      <div className="grid grid-cols-3 gap-3">
        {joinAs.map(([role, label, hint, Icon]) => (
          <Link key={role} to={`/register?role=${role}`} className="rounded-2xl border border-brand/20 bg-white p-3">
            <Icon className="mb-2 text-brand" />
            <b className="block">{label}</b>
            <span className="text-sm text-muted">{hint}</span>
          </Link>
        ))}
      </div>
    </AuthShell>
  )
}
