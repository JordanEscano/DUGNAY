import Logo from '../../components/Logo'
import { useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router'
import { ArrowRight, Droplet, Eye, EyeOff, Lock, LogIn, Mail, MessageCircle, Search, ShieldCheck, User } from 'lucide-react'
import { api } from '../../lib/api'
import { homePath } from '../../lib/homePath'
import { supabase } from '../../lib/supabaseClient'
import { useAuth } from './AuthContext'

const groups = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-']
const roles = [['donor', 'I want to donate', 'Give blood', Droplet], ['requester', 'I need blood', 'Ask for a donor', Search], ['facility', 'Hospital or blood center', 'Needs approval', ShieldCheck]]
const input = 'h-[50px] w-full rounded-[14px] border border-stone-300 bg-white px-4 text-sm outline-none focus:border-brand focus:ring-4 focus:ring-brand/10'
const submitButton = 'flex h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-[14px] bg-gradient-to-br from-[#c81e2d] to-[#6d0a13] text-sm font-bold text-white shadow-lg shadow-brand/25 transition hover:-translate-y-0.5 disabled:opacity-70'
const ease = 'duration-[600ms] [transition-timing-function:cubic-bezier(.65,0,.35,1)]'
const side = `flex min-h-dvh flex-col items-center px-5 pt-12 pb-8 text-center lg:pt-8 transition-all ${ease} [grid-area:1/1] lg:absolute lg:inset-y-0 lg:left-0 lg:min-h-0 lg:w-1/2 lg:overflow-y-auto lg:px-14`

const iconSpot = 'pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-brand'

const Field = ({ icon: Icon, label, ...props }) => (
  <div className="relative">
    <Icon size={16} className={iconSpot} />
    <input {...props} required placeholder={label} aria-label={label} className={`${input} pl-11`} />
  </div>
)

async function google() {
  localStorage.removeItem('dugnay-forget')
  await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: `${window.location.origin}/login` } })
}

function Password({ name, placeholder, autoComplete, minLength }) {
  const [show, setShow] = useState(false)
  return (
    <div className="relative">
      <Lock size={16} className={iconSpot} />
      <input name={name} type={show ? 'text' : 'password'} required minLength={minLength} autoComplete={autoComplete} placeholder={placeholder} aria-label={placeholder} className={`${input} pr-12 pl-11`} />
      <button type="button" aria-label={show ? 'Hide password' : 'Show password'} onClick={() => setShow(!show)} className="absolute top-2 right-2 grid size-8 cursor-pointer place-items-center text-muted">
        {show ? <Eye size={16} /> : <EyeOff size={16} />}
      </button>
    </div>
  )
}

function Heading({ title, text }) {
  return (
    <>
      <Logo className="mx-auto size-[68px]" />
      <p className="mt-2 font-display text-3xl tracking-widest text-brand">DUGNAY</p>
      <p className="text-[11px] tracking-wider text-muted">Connecting Communities, Bridging Lives.</p>
      <h1 className="mt-4 text-3xl">{title}</h1>
      <p className="mt-1 mb-4 text-sm text-muted">{text}</p>
    </>
  )
}

const Art = () => (
  <div aria-hidden="true" className="relative mb-10 grid size-44 place-items-center">
    <span className="absolute inset-4 animate-ping rounded-full border-2 border-white/40 [animation-duration:2.8s]" />
    <span className="absolute inset-0 rounded-full border border-dashed border-white/40" />
    <span className="absolute inset-6 rounded-full bg-white/10" />
    <span className="grid size-20 place-items-center rounded-full bg-white text-brand shadow-2xl"><Droplet size={40} fill="currentColor" /></span>
    {[['O+', 'top-0 -left-2', '0s'], ['A+', '-top-2 right-0', '.6s'], ['B+', 'bottom-2 -left-4', '1.2s'], ['AB+', '-right-4 bottom-4', '1.8s']].map(([g, spot, delay]) => (
      <span key={g} style={{ animationDelay: delay }} className={`absolute grid size-11 animate-bounce place-items-center rounded-full bg-white text-sm font-bold text-brand shadow-lg [animation-duration:3s] ${spot}`}>{g}</span>
    ))}
    <svg viewBox="0 0 220 30" className="absolute -bottom-8 w-56 animate-pulse" fill="none" stroke="currentColor" strokeWidth="2"><path d="M0 15H80l8-11 10 22 10-18 6 7h106" /></svg>
  </div>
)

const panel = `absolute inset-y-0 flex w-1/2 flex-col items-center justify-center px-14 transition-transform ${ease}`
const ghost = 'flex min-w-36 cursor-pointer items-center justify-center gap-2 rounded-[13px] border border-white/70 bg-white/15 px-7 py-3 text-xs font-bold transition hover:-translate-y-0.5 hover:border-white'

const Backdrop = () => (
  <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden text-brand lg:block">
    <span className="absolute -top-24 -right-20 size-96 rounded-full bg-brand/10" />
    <span className="absolute -bottom-32 -left-24 size-96 rounded-full bg-brand/10" />
    <span className="absolute top-1/2 h-0.5 w-full bg-brand/20" />
    {['top-[10%] left-[3%]', 'right-[3%] bottom-[10%]'].map((spot) => <Droplet key={spot} size={64} fill="currentColor" className={`absolute opacity-30 ${spot}`} />)}
  </div>
)

export default function Auth() {
  const { profile, error: profileError } = useAuth()
  const { pathname, search, state } = useLocation()
  const [register, setRegister] = useState(pathname === '/register')
  const wanted = new URLSearchParams(search).get('role')
  const [role, setRole] = useState(roles.some((r) => r[0] === wanted) ? wanted : 'donor')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (profile) return <Navigate to={state?.from ?? homePath(profile.role)} replace />

  const go = (toRegister) => { setError(''); setRegister(toRegister) }

  async function submit(e) {
    e.preventDefault()
    const form = Object.fromEntries(new FormData(e.target))
    if (register && form.password !== form.confirm) return setError('Passwords do not match.')
    setBusy(true)
    setError('')
    try {
      if (register) {
        const { confirm: _, ...details } = form
        await api('/auth/register', { ...details, role, consent: form.consent === 'on' })
      }
      if (register || form.remember) localStorage.removeItem('dugnay-forget')
      else localStorage.setItem('dugnay-forget', '1')
      const { error } = await supabase.auth.signInWithPassword({ email: form.email, password: form.password })
      if (error) throw error
    } catch (err) {
      setError(err.message)
    }
    setBusy(false)
  }

  return (
    <div className="relative min-h-dvh overflow-hidden lg:grid lg:place-items-center lg:p-6">
      <Backdrop />
      <main className="relative z-10 grid w-full lg:block overflow-hidden bg-white lg:h-[760px] lg:max-h-[calc(100dvh-3rem)] lg:max-w-[1080px] lg:rounded-[28px] lg:shadow-[0_34px_90px_rgb(109_10_19/.22)]">
        <svg aria-hidden="true" viewBox="0 0 400 80" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 top-0 h-20 w-full lg:hidden"><path className="fill-brand/10" d="M0 0H400V70C310 80 250 30 170 35S60 90 0 75Z" /><path className="fill-brand/10" d="M0 0H400V40C320 55 260 20 190 28S70 75 0 55Z" /></svg>
        <section className={`${side} ${register ? 'invisible z-10 translate-x-full opacity-0' : 'z-20 translate-x-0 opacity-100'}`}>
          <form onSubmit={submit} className="w-full lg:my-auto max-w-[390px] space-y-3">
            <Heading title="Welcome back" text="Sign in to find donors, track requests and chat privately." />
            <div aria-hidden="true" className="flex justify-center gap-3">
              {[Droplet, ShieldCheck, MessageCircle].map((Icon, i) => <span key={i} className="grid size-11 place-items-center rounded-[13px] bg-brand-soft text-brand"><Icon size={16} /></span>)}
            </div>
            <Field icon={Mail} label="Email address" name="email" type="email" autoComplete="email" />
            <Password name="password" placeholder="Password" autoComplete="current-password" />
            <div className="flex items-center justify-between text-xs">
              <label className="flex cursor-pointer items-center gap-2 text-muted"><input type="checkbox" name="remember" defaultChecked className="size-4 accent-brand" />Remember me</label>
              <Link to="/forgot-password" className="font-bold text-brand">Forgot password?</Link>
            </div>
            <button disabled={busy} className={submitButton}><LogIn size={16} />{busy ? 'Please wait…' : 'Sign in'}</button>
            <div className="flex items-center gap-3 text-xs text-muted"><span className="h-px flex-1 bg-stone-200" />or<span className="h-px flex-1 bg-stone-200" /></div>
            <button type="button" onClick={google} className="flex h-[50px] w-full cursor-pointer items-center justify-center gap-3 rounded-[14px] border border-stone-400 bg-white text-sm font-bold"><span className="grid size-6 place-items-center rounded-full bg-stone-100">G</span>Continue with Google</button>
            <p className="text-xs text-muted lg:hidden">New to DUGNAY? <button type="button" onClick={() => go(true)} className="font-bold text-brand underline">Sign up</button></p>
          </form>
        </section>

        <section className={`${side} ${register ? 'z-20 translate-x-0 opacity-100 lg:translate-x-full' : 'invisible z-10 translate-x-0 opacity-0'}`}>
          <form onSubmit={submit} className="w-full lg:my-auto max-w-[440px] space-y-2">
            <Heading title="Create account" text="Join DUGNAY and help your community." />
            <p className="text-left text-[11px] font-bold text-muted">What brings you here?</p>
            <div className="grid grid-cols-3 gap-2">
              {roles.map(([value, label, hint, Icon]) => (
                <button key={value} type="button" aria-pressed={role === value} onClick={() => setRole(value)} className={`cursor-pointer rounded-[14px] border-2 p-2 text-left ${role === value ? 'border-brand bg-brand-soft' : 'border-stone-200 bg-white'}`}>
                  <Icon size={16} className="text-brand" /><b className="block text-xs">{label}</b><span className="text-[10px] text-muted">{hint}</span>
                </button>
              ))}
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              <Field icon={User} label="Full name" name="fullName" autoComplete="name" />
              <Field icon={Mail} label="Email address" name="email" type="email" autoComplete="email" />
            </div>
            {role === 'facility' && (
              <>
                <input name="facilityName" required placeholder="Hospital or blood center name" aria-label="Hospital or blood center name" className={input} />
                <p className="text-left text-[11px] text-muted">An admin checks your account before you can post requests or drives.</p>
              </>
            )}
            {role === 'donor' && (
              <select name="bloodGroup" required defaultValue="" aria-label="Blood group" className={input}>
                <option value="" disabled>Blood group</option>
                {groups.map((g) => <option key={g}>{g}</option>)}
              </select>
            )}
            <div className="grid gap-2 sm:grid-cols-2">
              <Password name="password" placeholder="Password" autoComplete="new-password" minLength={8} />
              <Password name="confirm" placeholder="Confirm password" autoComplete="new-password" minLength={8} />
            </div>
            <label className="flex gap-2 text-left text-[11px] text-muted"><input name="consent" type="checkbox" required className="accent-brand" />I agree that DUGNAY may store my details, including blood group if given, to coordinate blood donation.</label>
            <button disabled={busy} className={submitButton}><Droplet size={16} />{busy ? 'Please wait…' : 'Create account'}</button>
            <p className="text-xs text-muted lg:hidden">Already have an account? <button type="button" onClick={() => go(false)} className="font-bold text-brand underline">Sign in</button></p>
          </form>
        </section>

        <div className={`absolute inset-y-0 left-1/2 z-[100] hidden w-1/2 overflow-hidden transition-transform lg:block ${ease} ${register ? '-translate-x-full' : 'translate-x-0'}`}>
          <div className={`relative left-[-100%] h-full w-[200%] transform-gpu bg-[radial-gradient(circle_at_25%_15%,#e43a48,transparent_40%),radial-gradient(circle_at_80%_90%,#e43a48,transparent_35%),linear-gradient(135deg,#a90f1c,#3d0509)] text-center text-white transition-transform ${ease} ${register ? 'translate-x-1/2' : 'translate-x-0'}`}>
            <svg aria-hidden="true" viewBox="0 0 1200 160" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 bottom-0 h-36 w-full fill-white/10"><path d="M0 70C150 0 250 120 420 90S650 20 820 80s260 40 380-20V160H0Z" /><path d="M0 110C180 60 300 150 480 125S700 80 880 125s220 20 320-10V160H0Z" /></svg>
            <div className={`${panel} left-0 ${register ? 'translate-x-0' : '-translate-x-[20%]'}`} inert={!register}>
              <Art />
              <h2 className="text-3xl font-bold">Welcome back!</h2>
              <p className="mt-3 mb-7 max-w-xs text-sm font-bold">Sign in to follow your requests, chats and donation drives.</p>
              <button type="button" onClick={() => go(false)} className={ghost}>Sign in<ArrowRight size={14} /></button>
            </div>
            <div className={`${panel} right-0 ${register ? 'translate-x-[20%]' : 'translate-x-0'}`} inert={register}>
              <Art />
              <h2 className="text-3xl font-bold">Every drop connects</h2>
              <p className="mt-3 mb-5 max-w-xs text-sm font-bold">Create your DUGNAY account and be the match your community needs.</p>
              <div className="mb-7 flex max-w-sm flex-wrap justify-center gap-2 text-xs font-bold">
                {['Verified requests', 'Private chat', 'Donation drives', 'Donor record'].map((t) => <span key={t} className="rounded-full border border-white/30 bg-white/10 px-3 py-1.5">✓ {t}</span>)}
              </div>
              <button type="button" onClick={() => go(true)} className={ghost}>Sign up<ArrowRight size={14} /></button>
            </div>
          </div>
        </div>
      </main>
      {(error || profileError) && <p role="alert" className="fixed bottom-6 left-1/2 z-50 w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 rounded-xl bg-[#2b1518] px-4 py-3 text-xs text-white shadow-lg">{error || profileError}</p>}
    </div>
  )
}