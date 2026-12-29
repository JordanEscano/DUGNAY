import { useEffect, useState } from 'react'
import { Link, NavLink, Navigate, Outlet, useLocation } from 'react-router'
import { CalendarDays, Droplet, Home, MessageCircle, User } from 'lucide-react'
import Logo from '../../components/Logo'
import { api } from '../../lib/api'
import { roleLabel } from '../../lib/labels'
import { useAuth } from '../auth/AuthContext'

// Own navigation for hospitals and blood centers (separate from donors and requesters)
const tabs = [
  ['/facility', 'Home', Home],
  ['/facility/requests', 'Requests', Droplet],
  ['/facility/drives', 'Drives', CalendarDays],
  ['/facility/messages', 'Messages', MessageCircle],
  ['/facility/profile', 'Profile', User],
]
// While waiting for approval, only Home and Profile are open
const waitingPaths = ['/facility', '/facility/profile']

export default function FacilityLayout() {
  const { profile, signOut } = useAuth()
  const { pathname } = useLocation()
  const [unread, setUnread] = useState(0)
  const waiting = profile.status === 'pending'

  useEffect(() => {
    const load = () => api('/notifications').then((d) => setUnread(d.unread)).catch(() => {})
    load()
    const timer = setInterval(load, 30000)
    return () => clearInterval(timer)
  }, [pathname])

  if (waiting && !waitingPaths.includes(pathname.replace(/\/$/, ''))) return <Navigate to="/facility" replace />
  const shown = waiting ? tabs.filter(([to]) => waitingPaths.includes(to)) : tabs

  return (
    <div className="md:flex">
      <nav className="fixed inset-x-0 bottom-0 z-[1000] flex justify-around border-t border-brand/15 bg-white p-2 md:sticky md:top-0 md:h-screen md:w-60 md:flex-col md:justify-start md:gap-2 md:border-t-0 md:border-r md:p-4">
        <Link to="/facility" className="hidden items-center gap-3 p-2 font-display text-3xl tracking-widest text-brand md:flex"><Logo className="size-11" />DUGNAY</Link>
        {shown.map(([to, label, Icon]) => (
          <NavLink key={to} to={to} end={to === '/facility'} className={({ isActive }) =>
            `relative flex flex-col items-center gap-1 rounded-xl px-2 py-2 text-xs font-bold md:flex-row md:gap-3 md:px-4 md:text-base ${isActive ? 'bg-brand-soft text-brand' : 'text-muted'}`}>
            <Icon size={20} /><span>{label}</span>
            {to.endsWith('/messages') && unread > 0 && <span className="rounded-full bg-brand px-1.5 text-xs text-white">{unread}</span>}
          </NavLink>
        ))}
        <div className="mt-auto hidden items-center gap-3 rounded-2xl bg-brand-soft p-3 md:flex">
          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-brand font-bold text-white">{profile.full_name[0]}</span>
          <div><b>{profile.full_name}</b>
          <p className="text-sm text-muted">{roleLabel.facility}</p></div>
        </div>
        <button onClick={signOut} className="hidden cursor-pointer rounded-xl border border-brand py-3 font-bold text-brand md:block">Sign out</button>
      </nav>
      <main className="min-w-0 flex-1 pb-24 md:pb-0"><Outlet /></main>
    </div>
  )
}
