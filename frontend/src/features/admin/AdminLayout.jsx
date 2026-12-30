import Logo from '../../components/Logo'
import { useEffect, useState, Fragment } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router'
import { BarChart3, CalendarDays, Droplet, Flag, Map, Menu, ShieldCheck, User, Users } from 'lucide-react'
import { api } from '../../lib/api'
import { useAuth } from '../auth/AuthContext'

const links = [['/admin', 'Overview', BarChart3], ['/admin/review', 'Requests', Droplet], ['/admin/reports', 'Safety reports', Flag], ['/admin/facilities', 'Facilities', ShieldCheck], ['/admin/accounts', 'Accounts', Users], ['/admin/drives', 'Donation drives', CalendarDays], ['/admin/map', 'Admin map', Map], ['/admin/profile', 'Account', User]]
const groups = { '/admin': 'WORK', '/admin/accounts': 'MANAGE', '/admin/profile': 'YOU' }

export default function AdminLayout() {
  const { profile, signOut } = useAuth()
  const { pathname } = useLocation()
  const [data, setData] = useState(null)
  const [search, setSearch] = useState('')
  const [error, setError] = useState('')
  const [menu, setMenu] = useState(false)
  const load = () => api('/admin').then(setData).catch((e) => setError(e.message))
  useEffect(() => { load() }, [pathname])
  if (!data) return <p className="p-6">{error || 'Loading…'}</p>

  const pending = data.accounts.filter((a) => a.role === 'facility' && a.status === 'pending')
  const waiting = data.requests.filter((r) => r.status === 'pending_review')
  const badge = { '/admin/review': waiting.length, '/admin/facilities': pending.length, '/admin/reports': data.reports.length }
  const name = (id) => data.accounts.find((a) => a.id === id)?.full_name ?? 'Unknown'
  const post = (path, body) => api(path, body).then(load).catch((e) => setError(e.message))

  return (
    <div className="md:flex">
      {menu && <button aria-label="Close menu" onClick={() => setMenu(false)} className="fixed inset-0 z-[1050] bg-black/50 md:hidden" />}
      <nav onClick={(e) => e.target.closest('a') && setMenu(false)} className={`fixed inset-y-0 left-0 z-[1100] flex w-64 flex-col gap-1 overflow-y-auto bg-[#2b1518] p-3 font-bold text-white transition-all md:visible md:sticky md:top-0 md:h-screen md:w-60 md:shrink-0 md:translate-x-0 ${menu ? 'visible translate-x-0' : 'invisible -translate-x-full'}`}>
        <div className="mb-4 flex items-center gap-3 p-1"><Logo onDark className="size-11" /><p className="font-display text-2xl leading-none tracking-widest">DUGNAY<span className="block text-xs">ADMINISTRATOR</span></p></div>
        {links.map(([to, label, Icon]) => (
          <Fragment key={to}>
          {groups[to] && <p className="px-3 pt-3 text-xs text-white/50">{groups[to]}</p>}
          <NavLink to={to} end className={({ isActive }) => `flex items-center gap-3 rounded-xl p-3 ${isActive ? 'bg-white/15' : ''}`}>
            <Icon size={20} />{label}
            {badge[to] > 0 && <span className="ml-auto rounded-full bg-brand px-2 text-xs">{badge[to]}</span>}
          </NavLink>
          </Fragment>
        ))}
        <button onClick={signOut} className="cursor-pointer rounded-xl border border-white/30 p-3 mt-auto">Sign out</button>
      </nav>
      <main className="min-w-0 flex-1 space-y-4 p-4 lg:p-6">
        <header className="flex flex-wrap items-center gap-3">
          <button aria-label="Open menu" aria-expanded={menu} onClick={() => setMenu(true)} className="grid size-11 cursor-pointer place-items-center rounded-xl bg-transparent text-ink md:hidden"><Menu /></button>
          <div className="min-w-0 flex-1">
            <h1 className="text-3xl md:text-4xl">{links.find((l) => l[0] === pathname)?.[1]}</h1>
            <p className="text-sm text-muted">{new Date().toLocaleDateString('en-PH', { dateStyle: 'full' })}</p>
          </div>
          {['/admin', '/admin/review', '/admin/accounts', '/admin/facilities'].includes(pathname) && <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search accounts or requests" aria-label="Search accounts or requests" className="field order-last !rounded-full sm:order-none sm:max-w-xs" />}
          <Link to="/admin/profile" aria-label="My profile" className="grid size-12 place-items-center rounded-full bg-brand font-bold text-white">{profile.full_name[0]}</Link>
        </header>
        {error && <p role="alert" className="text-brand">{error}</p>}
        <Outlet context={{ ...data, search: search.toLowerCase(), pending, waiting, name, post }} />
      </main>
    </div>
  )
}
