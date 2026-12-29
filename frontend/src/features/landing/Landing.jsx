import Logo from '../../components/Logo'
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import hero from '../../assets/hero.svg'
import donorArt from '../../assets/donor.svg'
import requestArt from '../../assets/request.svg'
import facilityArt from '../../assets/facility.svg'
import mapArt from '../../assets/map.svg'
import chatArt from '../../assets/chat.svg'
import qrArt from '../../assets/qr.svg'
import driveArt from '../../assets/drive.svg'
import careArt from '../../assets/care.svg'
import privacyArt from '../../assets/privacy.svg'
import communityArt from '../../assets/community.svg'
import { Bell, Check, Clock, Flag, Menu, Plus, ShieldCheck, X } from 'lucide-react'

const links = [['why', 'Why DUGNAY'], ['how-to', 'How to use'], ['features', 'Features'], ['donate', 'Before you donate'], ['faq', 'FAQ']]
const groups = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-']

const problems = [
  ['Scattered', 'Requests live in social posts, personal contacts and separate community groups.', 'One map and one request list that you can filter by blood group and area.'],
  ['Hard to trust', 'It is difficult to tell whether a donor is available or a request is still active and checked.', 'Public requests are checked first and show a clear status. Donors set their own availability.'],
  ['Too exposed', 'Public posts can reveal contact details and sensitive patient information.', 'Pins show an approximate area, chat stays private and phone numbers are never public.'],
]

const guides = [
  { img: donorArt, role: 'donor', title: 'If you want to donate', text: 'Decide when people can reach you, then answer the requests you can help with.', action: 'Become a donor', steps: ['Sign up and choose “I want to donate”.', 'On your profile, choose Available and save your approximate location.', 'Open “Needs near me” and tap “I can come”.', 'Chat with the requester and arrive on time.'] },
  { img: requestArt, role: 'requester', title: 'If you need blood', text: 'Ask a hospital or blood center to check your request, or ask one donor directly.', action: 'Request blood', steps: ['Sign up and choose “I need blood”.', 'Tap “Request blood” and enter the blood group, bags, facility and time.', 'Ask a facility to check it, or ask one donor directly.', 'Message donors, then tap “Mark as done”.'] },
  { img: facilityArt, role: 'facility', title: 'If you are a hospital or blood center', text: 'Keep requests for your facility accurate and invite the community to donate.', action: 'Register your facility', steps: ['Sign up and choose “Hospital or blood center”.', 'Wait for an administrator to approve your account.', 'Check the requests sent to you and update their status.', 'Post donation drives and show the check-in QR code at the venue.'] },
]

const showcase = [
  [mapArt, 'Interactive map', 'Browse donors and verified requests. Filter by blood group, search an area or facility, and show only donors who are available now.'],
  [chatArt, 'Private in-app messaging', 'Agree on a time and place without giving out your mobile number.'],
  [qrArt, 'QR request card', 'Every active request gets a QR code and link, so friends and groups can pass it on without any phone numbers or patient details.'],
  [driveArt, 'Donation drive calendar', 'See upcoming drives, tap “I’m interested” and check in at the venue with a QR code.'],
]
const extras = [
  [Clock, 'Availability scheduler', 'Set your status and the days and hours you can be contacted.'],
  [ShieldCheck, 'Verified request tracker', 'Follow each request from review until it is done or closed.'],
  [Bell, 'Donor record and reminders', 'Keep your donation history and set your own follow-up date.'],
  [Flag, 'Block and report', 'Stop unwanted messages and tell the team about a problem.'],
]

const steps = [
  ['Submit a request', 'Enter the blood group, number of bags, facility and needed-by date.'],
  ['Review and verify', 'An administrator or approved facility checks it first.'],
  ['Donors respond', 'Donors coordinate with the requester through private chat.'],
  ['Status is updated', 'It is marked Done when the blood is found, or Closed if it is cancelled or runs out of time.'],
]
const statuses = [
  ['Waiting for check', 'bg-amber-100 text-amber-900', 'Sent, but donors cannot see it yet.'],
  ['Open', 'bg-green-100 text-green-900', 'Checked and still needed. Donors can respond.'],
  ['Done', 'bg-green-800 text-white', 'The requester marked the blood as found.'],
  ['Closed', 'bg-stone-200 text-stone-900', 'Cancelled, or the needed-by time has passed.'],
]

const requirements = [
  ['16 to 65 years old', 'Ages 16 and 17 need written consent from a parent or guardian. Donors over 60 are usually regular donors.'],
  ['At least 50 kg', 'Your weight helps decide how much blood can safely be collected.'],
  ['Healthy on the day', 'Staff check your health history, blood pressure and hemoglobin.'],
  ['About 3 months apart', 'This is the usual wait between whole blood donations. You may be asked to wait longer.'],
]
const care = [
  ['Before you go', ['Sleep at least 6 hours.', 'Eat a light meal and avoid fatty food.', 'Drink plenty of water.', 'No alcohol for 24 hours.']],
  ['After you donate', ['Rest for 10 to 15 minutes.', 'Press on the needle site if it bleeds.', 'Keep drinking fluids.', 'Skip heavy lifting for the day.']],
]

const privacy = ['Pins show an approximate area, never an exact home address.', 'Phone numbers are never shown publicly.', 'No continuous GPS tracking.', 'Each user sees only what their role needs.']
const not = ['Not a hospital, blood bank or emergency medical service.', 'Does not decide donor eligibility or blood compatibility.', 'Cannot guarantee that a donor will respond.', 'Core features need an internet connection.']
const team = [['Jordan M. Escaño', 'Project Manager | Developer'], ["N'Drew James F. Mondero", 'Developer'], ['Ralph Laurence S. Adonis', 'UI/UX'], ['Jerome Ralph C. Miras', 'QA Tester'], ['May Ann R. Trinidad', 'Document']]
const faqs = [
  ['Will people see my phone number or address?', 'No. Chats stay inside DUGNAY and the map shows an approximate area only.'],
  ['Does DUGNAY track my location?', 'There is no continuous GPS tracking. Donors can choose to save an approximate location, about 1 km, so they appear in the right area.'],
  ['Can anyone donate?', 'The hospital or blood center decides if you can donate. DUGNAY does not check eligibility.'],
  ['Why is my request not visible yet?', 'Requests sent to a hospital or blood center stay hidden until they are checked.'],
  ['Can I ask one donor directly?', 'Yes. Pick a donor on the map and tap “Ask”. Only that donor sees the request, and no hospital checks it first.'],
  ['Who can post donation drives?', 'Administrators and approved hospitals or blood centers.'],
  ['What if someone bothers me in chat?', 'You can block them or send a report from the chat menu.'],
  ['What if it is an emergency?', 'Contact a hospital or blood bank right away. DUGNAY is not an emergency service.'],
]

// One wide container for every section, so the side space stays small
const wrap = 'mx-auto w-full max-w-[1760px] px-5 sm:px-8 xl:px-14'
const space = 'py-14 lg:py-24'
const section = `${wrap} ${space} scroll-mt-20`
const title = 'font-display text-4xl leading-none uppercase sm:text-5xl lg:text-6xl'
const lead = 'mt-4 max-w-2xl text-lg text-muted'
const card = 'rounded-3xl border border-brand/15 bg-white'
const solid = 'inline-block rounded-full bg-brand px-7 py-3.5 font-bold text-white transition hover:bg-[#7c0a16]'
const outline = 'inline-block rounded-full border-2 border-brand px-7 py-3 font-bold text-brand transition hover:bg-brand-soft'

function Nav() {
  const [open, setOpen] = useState(false)
  return (
    <header className="sticky top-0 z-50 border-b border-brand/10 bg-white/95 backdrop-blur">
      <div className={`${wrap} flex h-20 items-center gap-3 sm:gap-4 lg:gap-6 xl:gap-10`}>
        <a href="#top" className="mr-auto flex items-center gap-1.5 font-display text-2xl tracking-widest text-brand sm:gap-2.5 sm:text-3xl"><Logo className="size-9 sm:size-12" />DUGNAY</a>
        {links.map(([id, label]) => <a key={id} href={`#${id}`} className="hidden text-sm font-bold transition hover:text-brand lg:block xl:text-base">{label}</a>)}
        <Link to="/login" className="hidden text-sm font-bold text-brand sm:block xl:text-base">Sign in</Link>
        <Link to="/register" className="shrink-0 whitespace-nowrap rounded-full bg-brand px-3.5 py-2 text-xs font-bold text-white sm:px-5 sm:py-2.5 sm:text-sm xl:px-7 xl:py-3 xl:text-base">Get started</Link>
        <button type="button" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)} className="shrink-0 cursor-pointer lg:hidden">{open ? <X /> : <Menu />}</button>
      </div>
      {open && (
        <nav className="border-t border-brand/10 px-5 py-2 lg:hidden">
          {links.map(([id, label]) => <a key={id} href={`#${id}`} onClick={() => setOpen(false)} className="block py-3 font-bold">{label}</a>)}
          <Link to="/login" className="block py-3 font-bold text-brand">Sign in</Link>
        </nav>
      )}
    </header>
  )
}

const Art = ({ src, className = '' }) => <img src={src} alt="" loading="lazy" className={`w-full ${className}`} />

export default function Landing() {
  // Smooth jumping from the menu, only while the landing page is open
  useEffect(() => {
    const root = document.documentElement
    root.classList.add('motion-safe:scroll-smooth')
    return () => root.classList.remove('motion-safe:scroll-smooth')
  }, [])

  return (
    <div id="top">
      <Nav />

      <section className={`${wrap} grid items-center gap-10 py-8 lg:min-h-[calc(100svh-5rem)] lg:grid-cols-[1fr_1.05fr] lg:gap-14`}>
        <div>
          <p className="mb-4 font-bold text-brand">Community-based blood donation and request mapping</p>
          <h1 className="font-display text-[clamp(3rem,6.2vw,7.5rem)] leading-[.92] uppercase">Connecting communities, <span className="text-brand">bridging lives.</span></h1>
          <p className="my-6 max-w-2xl text-lg text-muted xl:text-xl">DUGNAY connects blood donors with individuals, families and authorized healthcare facilities that need blood. See who needs help near you, choose when you can be contacted and talk privately, all in one place.</p>
          <div className="flex flex-wrap gap-3">
            <Link to="/login" className={solid}>Find donors and requests</Link>
            <Link to="/register?role=donor" className={outline}>Become a donor</Link>
          </div>
          <p className="mt-7 flex flex-wrap gap-x-6 gap-y-2 font-bold">
            {['Requests reviewed first', 'Approximate pins only', 'No public phone numbers'].map((x) => <span key={x} className="flex items-center gap-1.5"><Check size={18} className="text-green-800" />{x}</span>)}
          </p>
        </div>
        <img src={hero} alt="A community map with blood group pins, a donor and a requester" className="mx-auto w-full lg:max-h-[calc(100svh-8rem)]" />
      </section>

      <section className="border-y border-brand/10 bg-white">
        <div className={`${wrap} flex flex-wrap items-center justify-between gap-5 py-7`}>
          <div>
            <h2 className="font-display text-3xl uppercase">Which blood group do you need?</h2>
            <p className="text-muted">Sign in to see it on the map.</p>
          </div>
          <div className="grid w-full grid-cols-4 gap-2 sm:flex sm:w-auto sm:gap-3">
            {groups.map((g) => <Link key={g} to="/login" className="grid h-14 min-w-14 place-items-center rounded-full border-2 border-brand/20 px-3 text-lg font-bold text-brand transition hover:border-brand hover:bg-brand hover:text-white">{g}</Link>)}
          </div>
        </div>
      </section>

      <section id="why" className="scroll-mt-20 bg-[#7c0a16] text-white">
        <div className={`${wrap} ${space}`}>
          <h2 className={title}>Why DUGNAY?</h2>
          <p className="mt-4 max-w-2xl text-lg text-white/85">When someone needs blood, every hour spent searching matters. DUGNAY brings the search into one shared place for the community.</p>
          <div className="mt-10 grid gap-5 lg:grid-cols-3">
            {problems.map(([h, p, fix]) => (
              <div key={h} className="flex flex-col rounded-3xl border border-white/25 p-6 lg:p-8">
                <h3 className="font-display text-3xl uppercase">{h}</h3>
                <p className="mt-2 mb-6 text-white/85">{p}</p>
                <p className="mt-auto rounded-2xl bg-white p-4 font-bold text-brand"><span className="block text-sm text-muted">With DUGNAY</span>{fix}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="how-to" className={section}>
        <h2 className={title}>How to use DUGNAY</h2>
        <p className={lead}>Pick the path that fits you. You choose your role when you create an account.</p>
        <div className="mt-12 space-y-14 lg:space-y-20">
          {guides.map(({ img, role, title: heading, text, action, steps: list }, i) => (
            <div key={role} className="grid items-center gap-8 lg:grid-cols-2 lg:gap-16">
              <Art src={img} className={`mx-auto max-w-2xl ${i % 2 ? 'lg:order-2' : ''}`} />
              <div>
                <h3 className="font-display text-3xl uppercase sm:text-4xl">{heading}</h3>
                <p className="mt-2 max-w-xl text-lg text-muted">{text}</p>
                <ol className="my-6 space-y-3">
                  {list.map((x, n) => (
                    <li key={x} className={`${card} flex items-center gap-4 p-3 pr-5`}>
                      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-brand font-bold text-white">{n + 1}</span>{x}
                    </li>
                  ))}
                </ol>
                <Link to={`/register?role=${role}`} className={solid}>{action}</Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section id="features" className="scroll-mt-20 bg-brand-soft">
        <div className={`${wrap} ${space}`}>
          <h2 className={title}>Everything a community needs to coordinate</h2>
          <p className={lead}>From finding a donor to checking in at a drive, each step happens inside DUGNAY.</p>
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {showcase.map(([img, h, p]) => (
              <article key={h} className={`${card} overflow-hidden p-4 lg:p-5`}>
                <Art src={img} className="mx-auto aspect-[4/3] max-w-2xl object-contain" />
                <h3 className="mt-5 px-2 font-display text-3xl uppercase">{h}</h3>
                <p className="mt-1 px-2 pb-2 text-muted">{p}</p>
              </article>
            ))}
          </div>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {extras.map(([Icon, h, p]) => (
              <div key={h} className={`${card} p-6`}>
                <span className="mb-4 grid size-12 place-items-center rounded-2xl bg-brand-soft text-brand"><Icon /></span>
                <h3 className="text-lg font-bold">{h}</h3>
                <p className="text-muted">{p}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="how" className={section}>
        <h2 className={title}>From request to fulfilled, in the open</h2>
        <ol className="mt-10 grid gap-8 md:grid-cols-4">
          {steps.map(([h, p], i) => (
            <li key={h} className="relative">
              {i < steps.length - 1 && <span aria-hidden="true" className="absolute top-6 right-[-2rem] left-12 hidden h-0.5 bg-brand/25 md:block" />}
              <span className="relative mb-4 grid size-12 place-items-center rounded-full bg-brand text-lg font-bold text-white">{i + 1}</span>
              <h3 className="text-lg font-bold">{h}</h3>
              <p className="text-muted">{p}</p>
            </li>
          ))}
        </ol>
        <p className="mt-8 rounded-2xl bg-brand-soft p-4"><b>Asking one donor directly?</b> The request skips the review step and only the donor you pick can see it.</p>
        <h3 className="mt-12 font-display text-3xl uppercase">What each status means</h3>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {statuses.map(([s, tone, meaning]) => (
            <div key={s} className={`${card} p-5`}>
              <span className={`inline-block rounded-full px-4 py-1 font-bold ${tone}`}>{s}</span>
              <p className="mt-3 text-muted">{meaning}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="donate" className="scroll-mt-20 border-y border-brand/10 bg-white">
        <div className={`${wrap} ${space}`}>
          <h2 className={title}>Before you donate</h2>
          <p className={lead}>General guidance based on Department of Health and Philippine Red Cross requirements. The hospital or blood center screens every donor and makes the final decision.</p>
          <div className="mt-10 grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
            <dl className="grid gap-4 sm:grid-cols-2">
              {requirements.map(([h, p]) => (
                <div key={h} className="rounded-3xl bg-brand-soft p-5 lg:p-6">
                  <dt className="font-display text-3xl uppercase text-brand">{h}</dt>
                  <dd className="mt-2">{p}</dd>
                </div>
              ))}
            </dl>
            <Art src={careArt} className="mx-auto max-w-2xl" />
          </div>
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {care.map(([h, list]) => (
              <div key={h} className={`${card} p-6`}>
                <h3 className="mb-4 font-display text-3xl uppercase">{h}</h3>
                <ul className="space-y-2">{list.map((x) => <li key={x} className="flex gap-3"><Check size={20} className="mt-0.5 shrink-0 text-brand" />{x}</li>)}</ul>
              </div>
            ))}
          </div>
          <p className="mt-6 text-muted">Give blood voluntarily. Republic Act 7719, the National Blood Services Act of 1994, promotes voluntary blood donation.</p>
        </div>
      </section>

      <section id="privacy" className={section}>
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <Art src={privacyArt} className="mx-auto max-w-2xl" />
          <div>
            <h2 className={title}>Built to be privacy-conscious</h2>
            <ul className="mt-6 space-y-3 text-lg">{privacy.map((x) => <li key={x} className="flex gap-3"><Check className="mt-0.5 shrink-0 text-green-800" />{x}</li>)}</ul>
            <div className={`${card} mt-8 p-6`}>
              <h3 className="mb-4 font-display text-3xl uppercase">What DUGNAY is not</h3>
              <ul className="space-y-2">{not.map((x) => <li key={x} className="flex gap-3"><X size={20} className="mt-0.5 shrink-0 text-brand" />{x}</li>)}</ul>
            </div>
          </div>
        </div>
      </section>

      <section className={`${wrap} pb-14 lg:pb-24`}>
        <h2 className={title}>The people behind DUGNAY</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {team.map(([n, r]) => (
            <div key={n} className={`${card} p-6`}>
              <span className="mb-4 grid size-16 place-items-center rounded-full bg-brand font-display text-3xl text-white">{n[0]}</span>
              <b className="block text-lg">{n}</b>
              <p className="text-muted">{r}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="faq" className="scroll-mt-20 bg-brand-soft">
        <div className={`${wrap} ${space}`}>
          <h2 className={title}>Common questions</h2>
          <div className="mt-10 grid items-start gap-4 lg:grid-cols-2">
            {faqs.map(([q, a]) => (
              <details key={q} className={`${card} group p-5`}>
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-bold">{q}<Plus className="shrink-0 text-brand transition group-open:rotate-45" /></summary>
                <p className="mt-3 text-muted">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-brand text-white">
        <div className={`${wrap} grid items-center gap-8 py-14 lg:grid-cols-2`}>
          <div>
            <h2 className="max-w-2xl font-display text-5xl leading-none uppercase lg:text-7xl">Be the match your community is looking for</h2>
            <p className="mt-4 max-w-xl text-lg text-white/90">Create an account, set your availability and help when a neighbor needs it.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/register" className="rounded-full bg-white px-7 py-3.5 font-bold text-[#b3121f]">Get started</Link>
              <Link to="/login" className="rounded-full border-2 border-white px-7 py-3 font-bold">Sign in</Link>
            </div>
          </div>
          <Art src={communityArt} className="mx-auto max-w-3xl" />
        </div>
      </section>

      <footer className="bg-[#2b1518] text-white">
        <div className={`${wrap} grid gap-8 py-12 md:grid-cols-[2fr_1fr_1fr]`}>
          <div>
            <p className="flex items-center gap-2.5 font-display text-3xl tracking-widest"><Logo className="size-12" onDark />DUGNAY</p>
            <p className="mt-2 font-bold">Connecting Communities, Bridging Lives.</p>
            <p className="mt-3 max-w-md text-sm text-white/70">DUGNAY supports communication only and does not replace hospitals, blood banks, medical screening or professional transfusion procedures.</p>
          </div>
          <nav aria-label="Page sections" className="space-y-2 text-sm">
            <b className="block text-base">Explore</b>
            {links.map(([id, label]) => <a key={id} href={`#${id}`} className="block text-white/80 hover:text-white">{label}</a>)}
          </nav>
          <nav aria-label="Account" className="space-y-2 text-sm">
            <b className="block text-base">Account</b>
            {[['/login', 'Sign in'], ['/register?role=donor', 'Become a donor'], ['/register?role=requester', 'Request blood'], ['/register?role=facility', 'Register a facility']].map(([to, label]) => <Link key={to} to={to} className="block text-white/80 hover:text-white">{label}</Link>)}
          </nav>
        </div>
      </footer>
    </div>
  )
}