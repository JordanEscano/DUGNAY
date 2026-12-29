import { Link, useOutletContext } from 'react-router'

export default function Notifications() {
  const { items } = useOutletContext()
  return (
    <div className="grid content-start gap-3 p-4 md:grid-cols-2 lg:p-6 2xl:grid-cols-3 [&>h1]:col-span-full [&>.btn]:col-span-full">
      <h1 className="font-display text-4xl uppercase">Alerts</h1>
      {items.length === 0 && <p className="text-muted">Nothing new.</p>}
      {items.map((n) => <Link key={n.text + n.to} to={n.to} className="block rounded-3xl border border-brand/20 bg-white p-4 font-bold">{n.text}</Link>)}
    </div>
  )
}
