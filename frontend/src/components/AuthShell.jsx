import Logo from './Logo'
import { Droplet, KeyRound, Lock, MessageCircle, ShieldCheck } from 'lucide-react'

const steps = ['Enter your account email', 'Open the reset link we send', 'Choose a new password']

// Same look as the sign-in page: full screen on phones, card with a red panel on large screens
export default function AuthShell({ title, text, step = 1, children }) {
  return (
    <div className="grid min-h-dvh lg:place-items-center lg:p-6">
      <main className="relative grid w-full overflow-hidden bg-white lg:min-h-[640px] lg:max-w-[1080px] lg:grid-cols-2 lg:rounded-[28px] lg:shadow-[0_34px_90px_rgb(109_10_19/.22)]">
        <svg aria-hidden="true" viewBox="0 0 400 80" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 top-0 h-20 w-full lg:hidden"><path className="fill-brand/10" d="M0 0H400V70C310 80 250 30 170 35S60 90 0 75Z" /><path className="fill-brand/10" d="M0 0H400V40C320 55 260 20 190 28S70 75 0 55Z" /></svg>
        <section className="relative flex flex-col items-center px-5 pt-12 pb-8 text-center lg:justify-center lg:px-14 lg:py-10">
          <Logo className="size-[68px]" />
          <p className="mt-3 font-display text-3xl tracking-widest text-brand lg:mt-2">DUGNAY</p>
          <p className="mt-3 text-[11px] tracking-wider text-muted lg:mt-0">Connecting Communities, Bridging Lives.</p>
          <h1 className="mt-4 text-3xl lg:mt-6">{title}</h1>
          <p className="mt-3 mb-4 max-w-[390px] text-sm text-muted lg:mt-1 lg:mb-5 lg:max-w-sm">{text}</p>
          <div aria-hidden="true" className="mb-3 flex justify-center gap-3 lg:hidden">
            {[Droplet, ShieldCheck, MessageCircle].map((Icon, i) => <span key={i} className="grid size-11 place-items-center rounded-[13px] bg-brand-soft text-brand"><Icon size={16} /></span>)}
          </div>
          <div className="w-full max-w-[390px]">{children}</div>
          <p className="mt-8 hidden max-w-[390px] gap-2 text-left text-xs text-muted lg:flex">
            <Lock size={16} className="shrink-0" />DUGNAY helps people coordinate. It does not replace hospitals, blood banks or medical screening.
          </p>
        </section>

        <aside className="hidden flex-col items-center justify-center bg-[radial-gradient(circle_at_25%_15%,#e43a48,transparent_40%),radial-gradient(circle_at_80%_90%,#e43a48,transparent_35%),linear-gradient(135deg,#a90f1c,#3d0509)] px-14 text-white lg:flex">
          <div aria-hidden="true" className="relative mb-8 grid size-44 place-items-center">
            <span className="absolute inset-0 rounded-full border border-dashed border-white/40" />
            <span className="absolute inset-6 rounded-full bg-white/10" />
            <span className="relative grid size-20 place-items-center rounded-full bg-[#fff] text-[#b3121f] shadow-2xl"><KeyRound size={40} /></span>
          </div>
          <h2 className="mb-6 text-3xl font-bold">Get back into your account</h2>
          <ol className="w-full max-w-xs space-y-3">
            {steps.map((label, i) => (
              <li key={label} aria-current={step === i + 1 ? 'step' : undefined} className={`flex items-center gap-3 rounded-2xl border p-3 text-sm font-bold ${step === i + 1 ? 'border-white bg-white/20' : 'border-white/25'}`}>
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#fff] text-[#b3121f]">{i + 1}</span>{label}
              </li>
            ))}
          </ol>
        </aside>
      </main>
    </div>
  )
}