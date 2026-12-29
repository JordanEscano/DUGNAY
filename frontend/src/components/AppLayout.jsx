import Logo from './Logo'
import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router'
import { api } from '../lib/api'
import { CalendarDays, Droplet, Map as MapIcon, MessageCircle, ShieldCheck, User } from 'lucide-react'
import { useAuth } from '../features/auth/AuthContext'
import { roleLabel } from '../lib/labels'

// Donors and requesters. Home is reached from the Profile page (phone) or the logo (desktop).
export default function AppLayout() {
  const { profile, signOut } = useAuth()
  const { pathname } = useLocation()
  const [alerts, setAlerts] = useState({ unread: 0, items: [] })
  useEffect(() => {
    const load = () => api('/notifications').then(setAlerts).catch(() => {})
    load()
    const timer = setInterval(load, 30000)
    return () => clearInterval(timer)
  }, [pathname])

  // Donors look for requests near them; requesters look at the requests they follow
  const donor = profile.role === 'donor'
  const long = { '/drives': 'Donation drives', '/profile': 'My profile', '/requests': donor ? 'Needs near me' : 'Requests' }
  const short = { '/requests': donor ? 'Near me' : 'Requests' }
  const badge = { '/messages': alerts.unread }

  const tabs = [
    ['/map', 'Map', MapIcon],
    ['/requests', 'Requests', Droplet],
    ['/drives', 'Drives', CalendarDays],
    ['/messages', 'Messages', MessageCircle],
    ['/profile', 'Profile', User],
  ]
  const items = profile.role === 'admin' ? [...tabs, ['/admin', 'Admin', ShieldCheck]] : tabs

  return (
    <div className="md:flex">
      <nav className="fixed inset-x-0 bottom-0 z-[1000] flex justify-around border-t border-brand/15 bg-white p-2 md:sticky md:top-0 md:h-screen md:w-60 md:flex-col md:justify-start md:gap-2 md:border-t-0 md:border-r md:p-4">
        <Link to="/home" className="hidden items-center gap-3 p-2 font-display text-3xl tracking-widest text-brand md:flex"><Logo className="size-11" />DUGNAY</Link>
        {items.map(([to, label, Icon]) => (
          <NavLink key={to} to={to} className={({ isActive }) =>
            `flex flex-col items-center gap-1 rounded-xl px-2 py-2 text-xs font-bold md:flex-row md:gap-3 md:px-4 md:text-base ${isActive ? 'bg-brand-soft text-brand' : 'text-muted'}`}>
            <Icon size={20} /><span className="md:hidden">{short[to] ?? label}</span><span className="hidden md:inline">{long[to] ?? label}</span>
            {badge[to] > 0 && <span className="rounded-full bg-brand px-1.5 text-xs text-white">{badge[to]}</span>}
          </NavLink>
        ))}
        <div className="mt-auto hidden items-center gap-3 rounded-2xl bg-brand-soft p-3 md:flex">
          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-brand font-bold text-white">{profile.full_name[0]}</span>
          <div><b>{profile.full_name}</b>
          <p className="text-sm text-muted">{roleLabel[profile.role]}</p></div>
        </div>
        <button onClick={signOut} className="hidden cursor-pointer rounded-xl border border-brand py-3 font-bold text-brand md:block">Sign out</button>
      </nav>
      <main className="min-w-0 flex-1 pb-24 md:pb-0"><Outlet context={alerts} /></main>
    </div>
  )
}
