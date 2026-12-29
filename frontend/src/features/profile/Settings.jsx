import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { Bell, ChevronLeft, ChevronRight, KeyRound, LogOut, Moon, ShieldCheck, Type, User, Zap } from 'lucide-react'
import { getPref, setPref } from '../../lib/prefs'
import { supabase } from '../../lib/supabaseClient'
import { useAuth } from '../auth/AuthContext'

const card = 'rounded-3xl border border-brand/15 bg-white p-5'
const row = 'flex w-full cursor-pointer items-center gap-4 py-3 text-left'

const Label = ({ icon: Icon, title, text }) => (
  <>
    <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-brand-soft text-brand"><Icon size={20} /></span>
    <span className="min-w-0 flex-1"><b className="block">{title}</b><span className="text-sm text-muted">{text}</span></span>
  </>
)

function Toggle({ name, ...label }) {
  const [on, setOn] = useState(() => getPref(name))
  return (
    <label className={row}>
      <Label {...label} />
      <input type="checkbox" role="switch" checked={on} onChange={(e) => { setOn(e.target.checked); setPref(name, e.target.checked) }} className="relative h-8 w-14 shrink-0 cursor-pointer appearance-none rounded-full bg-stone-300 transition before:absolute before:top-1 before:left-1 before:size-6 before:rounded-full before:bg-[#fff] before:shadow before:transition checked:bg-brand checked:before:translate-x-6" />
    </label>
  )
}

const Section = ({ title, children }) => (
  <section className={card}>
    <h2 className="mb-1 text-lg font-bold">{title}</h2>
    <div className="divide-y divide-brand/10">{children}</div>
  </section>
)

export default function Settings() {
  const { profile, signOut } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [message, setMessage] = useState('')

  async function savePassword(e) {
    e.preventDefault()
    const form = e.target
    const { current, password, confirm } = Object.fromEntries(new FormData(form))
    if (password !== confirm) return setMessage('Passwords do not match.')
    const { error } = await supabase.auth.updateUser({ password, current_password: current })
    setMessage(error?.message ?? 'Password updated')
    if (!error) form.reset()
  }

  return (
    <div className="space-y-4 p-4 lg:p-6">
      <header className="flex items-center gap-4">
        <button aria-label="Back to my profile" onClick={() => navigate('/profile')} className="grid size-12 cursor-pointer place-items-center rounded-full border border-brand/20 bg-white"><ChevronLeft /></button>
        <div><h1 className="text-4xl">Settings</h1><p className="text-muted">Make DUGNAY work the way you like.</p></div>
      </header>

      <Link to="/profile" className="flex items-center gap-4 rounded-3xl bg-gradient-to-br from-[#c01a29] to-[#6d0a13] p-5 text-white shadow-lg">
        <span className="grid size-14 place-items-center rounded-full bg-[#fff] text-2xl font-bold text-[#b3121f]">{profile.full_name[0]}</span>
        <span className="flex-1"><b className="block text-xl">{profile.full_name}</b><span className="text-sm capitalize">{profile.role}</span></span>
        <User size={18} /><span className="font-bold">View profile</span>
      </Link>

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
        <Section title="Display">
          <Toggle name="dugnay-dark" icon={Moon} title="Dark mode" text="Easier on the eyes at night" />
          <Toggle name="dugnay-large" icon={Type} title="Larger text" text="Bigger text across the app" />
          <Toggle name="dugnay-calm" icon={Zap} title="Reduce motion" text="Turn off animations" />
        </Section>

        <Section title="Account">
          <Link to="/notifications" className={row}><Label icon={Bell} title="Alerts" text="Replies and request updates" /><ChevronRight /></Link>
          <div>
            <button aria-expanded={open} onClick={() => setOpen(!open)} className={row}><Label icon={KeyRound} title="Change password" text="At least 8 characters" /><ChevronRight className={open ? 'rotate-90' : ''} /></button>
            {open && (
              <form onSubmit={savePassword} className="space-y-2 pb-3">
                <input name="current" type="password" required autoComplete="current-password" placeholder="Current password" aria-label="Current password" className="field" />
                <input name="password" type="password" required minLength={8} autoComplete="new-password" placeholder="New password" aria-label="New password" className="field" />
                <input name="confirm" type="password" required minLength={8} autoComplete="new-password" placeholder="Confirm password" aria-label="Confirm password" className="field" />
                <button className="btn">Update password</button>
                <p role="status" className="text-sm font-bold text-brand">{message}</p>
              </form>
            )}
          </div>
          <button onClick={() => window.confirm('Sign out of DUGNAY?') && signOut()} className={row}><Label icon={LogOut} title="Sign out" text="End this session" /></button>
        </Section>

        <Section title="Privacy and safety">
          {['Your phone number is never shown to others.', 'Map pins show an approximate area, not your address.', 'DUGNAY does not decide medical eligibility.'].map((text) => (
            <p key={text} className="flex gap-3 py-3 text-sm"><ShieldCheck size={18} className="shrink-0 text-brand" />{text}</p>
          ))}
        </Section>
      </div>
    </div>
  )
}