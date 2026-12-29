import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { Bell, CalendarDays, ChevronRight, Info, MessageCircle, Settings } from 'lucide-react'
import { api } from '../../lib/api'
import { supabase } from '../../lib/supabaseClient'
import { useAuth } from '../auth/AuthContext'

export const card = 'rounded-3xl border border-brand/15 bg-white p-5'
const shortcuts = [['/messages', 'Messages', MessageCircle], ['/drives', 'Donation drives', CalendarDays], ['/notifications', 'Alerts', Bell]]
const groups = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-']

export default function ProfileShell({ subtitle, action, stats, children }) {
  const { profile } = useAuth()
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  useEffect(() => { supabase.auth.getUser().then(({ data }) => setEmail(data.user?.email ?? '')) }, [])

  async function save(e) {
    e.preventDefault()
    const { fullName, bloodGroup } = Object.fromEntries(new FormData(e.target))
    try {
      await api('/auth/me', { fullName, bloodGroup: bloodGroup || undefined })
      location.reload()
    } catch (err) { setError(err.message) }
  }

  return (
    <div className="space-y-4 p-4 lg:p-6">
      <header className="flex flex-wrap items-center gap-3">
        <div className="min-w-0 flex-1">
          <h1 className="text-4xl">My profile</h1>
          <p className="text-muted">{subtitle}</p>
        </div>
        {action && <div className="order-last w-full sm:order-none sm:w-auto">{action}</div>}
        <Link to="/home" aria-label="Info and help" title="Info and help" className="grid size-12 place-items-center rounded-full border border-brand/20 bg-white"><Info /></Link>
        <Link to="/settings" aria-label="Settings" className="grid size-12 place-items-center rounded-full border border-brand/20 bg-white"><Settings /></Link>
      </header>

      <section className={`${card} flex flex-wrap items-center gap-5`}>
        <span className="grid size-18 place-items-center rounded-full bg-brand text-3xl font-bold text-white">{profile.full_name[0]}</span>
        <div className="min-w-0 flex-1">
          <b className="block text-2xl break-words">{profile.full_name}</b>
          <span className="inline-block rounded-full bg-brand-soft px-3 py-1 text-xs font-bold text-brand capitalize">{profile.role === 'donor' ? 'Blood donor' : profile.role}{profile.status === 'pending' && ' (waiting for approval)'}</span>
        </div>
        <div className="flex w-full justify-around gap-4 text-center text-muted sm:w-auto sm:gap-8">
          {stats.map(([value, label, color = 'text-ink']) => <p key={label}><b className={`block font-display text-3xl ${color}`}>{value}</b>{label}</p>)}
        </div>
      </section>

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[2fr_1fr]">
        <div className="min-w-0 space-y-4">{children}</div>
        <div className="space-y-4">
          <form onSubmit={save} className={`${card} space-y-3`}>
            <h2 className="text-lg font-bold">Account details</h2>
            <label className="block text-sm font-bold">Full name<input name="fullName" defaultValue={profile.full_name} required minLength={2} className="field mt-1 font-normal" /></label>
            {profile.role === 'donor' && (
              <label className="block text-sm font-bold">Blood group
                <select name="bloodGroup" defaultValue="" className="field mt-1 font-normal">
                  <option value="">Keep my blood group</option>
                  {groups.map((g) => <option key={g}>{g}</option>)}
                </select>
              </label>
            )}
            <label className="block text-sm font-bold">Email<input value={email} readOnly className="field mt-1 font-normal text-muted" /></label>
            {error && <p role="alert" className="text-brand">{error}</p>}
            <button className="btn">Save changes</button>
            <Link to="/reset-password" state={{ askCurrent: true }} className="block text-center text-sm font-bold text-brand">Change password</Link>
          </form>
          <section className={`${card} space-y-2`}>
            <h2 className="text-lg font-bold">Shortcuts</h2>
            {shortcuts.map(([to, label, Icon]) => (
              <Link key={to} to={to} className="flex items-center gap-3 rounded-xl bg-paper p-3 font-bold"><Icon size={20} /><span className="flex-1">{label}</span><ChevronRight size={18} /></Link>
            ))}
          </section>
        </div>
      </div>
    </div>
  )
}