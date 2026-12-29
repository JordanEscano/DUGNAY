import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { ArrowLeft, Check, Circle, Eye, EyeOff, Lock, Mail, Send } from 'lucide-react'
import AuthShell from '../../components/AuthShell'
import { supabase } from '../../lib/supabaseClient'

const input = 'h-[50px] w-full rounded-[14px] border border-stone-300 bg-white pr-4 pl-11 text-sm outline-none focus:border-brand focus:ring-4 focus:ring-brand/10'
const button = 'flex h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-[14px] bg-gradient-to-br from-[#c81e2d] to-[#6d0a13] text-sm font-bold text-white shadow-lg shadow-brand/25 disabled:cursor-default disabled:opacity-60'
const outline = 'h-[50px] w-full cursor-pointer rounded-[14px] border border-brand bg-white text-sm font-bold text-brand'
const iconSpot = 'pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-brand'
const back = 'inline-flex items-center gap-2 text-sm font-bold text-brand'

const friendly = (error) => {
  if (error.status === 429) return 'Too many tries. Please wait a while, then try again.'
  if (error.name === 'AuthRetryableFetchError') return 'Could not reach the server. Check your internet and try again.'
  return error.message
}

const Alert = ({ text }) => text && <p role="alert" className="rounded-2xl border border-brand bg-brand-soft p-3 text-sm font-bold text-brand">{text}</p>

const BackToSignIn = () => <Link to="/login" className={back}><ArrowLeft size={16} />Back to sign in</Link>

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [sentTo, setSentTo] = useState('')
  const [showSent, setShowSent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [wait, setWait] = useState(0) // seconds until the same email can be sent again

  useEffect(() => {
    if (!wait) return
    const timer = setTimeout(() => setWait(wait - 1), 1000)
    return () => clearTimeout(timer)
  }, [wait])

  async function send(address) {
    setBusy(true)
    setError('')
    const { error } = await supabase.auth.resetPasswordForEmail(address, { redirectTo: `${location.origin}/reset-password` })
    setBusy(false)
    if (error) return setError(friendly(error))
    setSentTo(address)
    setShowSent(true)
    setWait(60)
  }

  function submit(e) {
    e.preventDefault()
    if (busy) return
    const address = email.trim()
    // Same email during the countdown: show the sent screen again instead of sending twice
    if (wait && address.toLowerCase() === sentTo.toLowerCase()) return setShowSent(true)
    send(address)
  }

  if (showSent) {
    return (
      <AuthShell title="Check your email" step={2} text={<>If <b className="break-all text-ink">{sentTo}</b> has an account, we sent a link to it. Check your spam folder too.</>}>
        <div className="space-y-3">
          <Alert text={error} />
          <button type="button" disabled={busy || wait > 0} onClick={() => send(sentTo)} className={button}>
            {busy ? 'Sending…' : wait ? `Resend link in ${wait}s` : 'Resend link'}
          </button>
          <button type="button" disabled={busy} onClick={() => { setShowSent(false); setError('') }} className={outline}>Use a different email</button>
          <BackToSignIn />
        </div>
      </AuthShell>
    )
  }

  return (
    <AuthShell title="Forgot password" text="Enter the email you signed up with and we will send you a link to set a new password.">
      <form onSubmit={submit} className="space-y-3">
        <Alert text={error} />
        <div className="relative">
          <Mail size={16} className={iconSpot} />
          <input name="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email address" aria-label="Email address" className={input} />
        </div>
        <button disabled={busy} className={button}><Send size={16} className="lg:hidden" />{busy ? 'Sending…' : 'Send reset link'}</button>
        <BackToSignIn />
      </form>
    </AuthShell>
  )
}

function PasswordField({ label, value, onChange, autoComplete = 'new-password' }) {
  const [show, setShow] = useState(false)
  return (
    <div className="relative">
      <Lock size={16} className={iconSpot} />
      <input type={show ? 'text' : 'password'} required autoComplete={autoComplete} value={value} onChange={(e) => onChange(e.target.value)} placeholder={label} aria-label={label} className={`${input} pr-12`} />
      <button type="button" aria-label={`${show ? 'Hide' : 'Show'} ${label.toLowerCase()}`} onClick={() => setShow(!show)} className="absolute top-2 right-2 grid size-9 cursor-pointer place-items-center text-muted">
        {show ? <Eye size={16} /> : <EyeOff size={16} />}
      </button>
    </div>
  )
}

export function ResetPassword() {
  // An expired or used link comes back with an error in the address
  const [view, setView] = useState(() => (/[?#&]error_code=/.test(location.search + location.hash) ? 'expired' : 'checking'))
  // Set by the Change password link in the app. The emailed reset link does not set it, because that person forgot the old one
  const askCurrent = Boolean(useLocation().state?.askCurrent)
  const [current, setCurrent] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (view === 'checking') supabase.auth.getSession().then(({ data }) => setView(data.session ? 'form' : 'expired'))
  }, [])

  const checks = [['At least 8 characters', password.length >= 8], ['Passwords match', confirm !== '' && password === confirm]]
  const ready = checks.every(([, ok]) => ok) && (!askCurrent || current !== '')

  async function submit(e) {
    e.preventDefault()
    if (!ready || busy) return
    setBusy(true)
    setError('')
    const { error } = await supabase.auth.updateUser({ password, ...(askCurrent && { current_password: current }) })
    setBusy(false)
    if (!error) return setView('done')
    if (error.name === 'AuthSessionMissingError') return setView('expired')
    setError(friendly(error))
  }

  if (view === 'checking') {
    return (
      <AuthShell title="New password" text="Checking your link…" step={3} />
    )
  }

  if (view === 'expired') {
    return (
      <AuthShell title="Link expired" text="This reset link has expired or was already used.">
        <div className="space-y-3">
          <Link to="/forgot-password" className={button}>Send a new link</Link>
          <BackToSignIn />
        </div>
      </AuthShell>
    )
  }

  if (view === 'done') {
    return (
      <AuthShell title="Password updated" text="Use your new password the next time you sign in." step={3}>
        <Link to="/login" className={button}>Continue to DUGNAY</Link>
      </AuthShell>
    )
  }

  return (
    <AuthShell title="New password" text={askCurrent ? 'Type your current password, then your new password twice.' : 'Type your new password twice so we know it is correct.'} step={3}>
      <form onSubmit={submit} className="space-y-3">
        <Alert text={error} />
        {askCurrent && <PasswordField label="Current password" autoComplete="current-password" value={current} onChange={setCurrent} />}
        <PasswordField label="New password" value={password} onChange={setPassword} />
        <PasswordField label="Confirm password" value={confirm} onChange={setConfirm} />
        <ul aria-live="polite" className="space-y-1 text-left text-sm">
          {checks.map(([label, ok]) => (
            <li key={label} className={`flex items-center gap-2 ${ok ? 'font-bold text-green-800' : 'text-muted'}`}>
              {ok ? <Check size={16} /> : <Circle size={16} />}{label}
            </li>
          ))}
        </ul>
        <button disabled={!ready || busy} className={button}>{busy ? 'Saving…' : 'Save password'}</button>
      </form>
    </AuthShell>
  )
}