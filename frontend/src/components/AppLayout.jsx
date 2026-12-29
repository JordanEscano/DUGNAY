import Logo from './Logo'
import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router'
import { api } from '../lib/api'
import { Bell, CalendarDays, ChevronDown, Droplet, LogOut, Map as MapIcon, MessageCircle, Settings, ShieldCheck, User } from 'lucide-react'
import { useAuth } from '../features/auth/AuthContext'
import { roleLabel } from '../lib/labels'

// Donors and requesters. Phones get a bottom tab bar; desktop gets a top bar with an account menu.
export default function AppLayout() {
  const { profile, signOut } = useAuth()
  const { pathname } = useLocation()
  const [alerts, setAlerts] = useState({ unread: 0, items: [] })
  const [menu, setMenu] = useState(false)
  const menuRef = useRef(null)

  useEffect(() => {
    const load = () => api('/notifications').then(setAlerts).catch(() => {})
    load()
    const timer = setInterval(load, 30000)
    return () => clearInterval(timer)
  }, [pathname])

  // The account menu closes on an outside click or Escape
  useEffect(() => {
    if (!menu) return
    const outside = (e) => { if (!menuRef.current?.contains(e.target)) setMenu(false) }
    const escape = (e) => { if (e.key === 'Escape') setMenu(false) }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('keydown', escape)
    }
  }, [menu])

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

  const menuLinks = [
    ['/profile', 'My profile', User],
    ['/settings', 'Settings', Settings],
    ['/notifications', 'Alerts', Bell],
  ]

  return (
    <div>
      <nav className="fixed inset-x-0 bottom-0 z-[1000] flex justify-around border-t border-brand/15 bg-white p-2 md:sticky md:top-0 md:bottom-auto md:h-16 md:items-stretch md:justify-start md:gap-1 md:border-t-0 md:border-b md:px-8 md:py-0 md:shadow-sm">
        <Link to="/home" className="hidden items-center gap-2 pr-6 font-display text-2xl tracking-widest text-brand md:flex"><Logo className="size-9" />DUGNAY</Link>
        {items.map(([to, label, Icon]) => (
          <NavLink key={to} to={to} className={({ isActive }) =>
            `flex flex-col items-center justify-center gap-1 rounded-xl px-2 py-2 text-xs font-bold md:flex-row md:gap-2 md:rounded-none md:border-b-[3px] md:px-4 md:text-sm ${isActive ? 'bg-brand-soft text-brand md:border-brand md:bg-transparent' : 'text-muted md:border-transparent'}`}>
            <Icon size={20} className="md:size-[18px]" /><span className="md:hidden">{short[to] ?? label}</span><span className="hidden md:inline">{long[to] ?? label}</span>
            {badge[to] > 0 && <span className="rounded-full bg-brand px-1.5 text-xs text-white">{badge[to]}</span>}
          </NavLink>
        ))}

        <div ref={menuRef} className="relative ml-auto hidden md:flex md:items-center">
          <button type="button" aria-haspopup="menu" aria-expanded={menu} onClick={() => setMenu(!menu)}
            className="flex cursor-pointer items-center gap-2.5 rounded-full border border-brand/15 bg-white py-1 pr-3 pl-1 hover:border-brand">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand text-sm font-bold text-white">{profile.full_name[0]}</span>
            <span className="text-left leading-tight">
              <b className="block text-sm">{profile.full_name}</b>
              <span className="block text-xs text-muted">{roleLabel[profile.role]}</span>
            </span>
            <ChevronDown size={16} className={`text-muted transition ${menu ? 'rotate-180' : ''}`} />
          </button>

          {menu && (
            <div role="menu" className="absolute top-full right-0 mt-2 w-64 overflow-hidden rounded-2xl border border-brand/15 bg-white shadow-xl">
              <div className="border-b border-brand/10 p-4">
                <b className="block">{profile.full_name}</b>
                <span className="text-sm text-muted">{roleLabel[profile.role]}</span>
              </div>
              <div className="p-2">
                {menuLinks.map(([to, label, Icon]) => (
                  <Link key={to} to={to} role="menuitem" onClick={() => setMenu(false)} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold hover:bg-brand-soft">
                    <Icon size={18} className="text-brand" />{label}
                  </Link>
                ))}
              </div>
              <div className="border-t border-brand/10 p-2">
                <button type="button" role="menuitem" onClick={() => { setMenu(false); signOut() }}
                  className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-bold text-brand hover:bg-brand-soft">
                  <LogOut size={18} />Log out
                </button>
              </div>
            </div>
          )}
        </div>
      </nav>
      <main className="min-w-0 pb-24 md:pb-0"><Outlet context={alerts} /></main>
    </div>
  )
}
