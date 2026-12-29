import { Link, useOutletContext } from 'react-router'
import { Bell, ChevronRight } from 'lucide-react'
import { PageHeader, card, page } from '../../components/ui'

export default function Notifications() {
  const { items } = useOutletContext()
  return (
    <div className={`${page} space-y-4`}>
      <PageHeader title="Alerts" subtitle="Replies and request updates." back />
      {items.length === 0 && (
        <p className="rounded-3xl border border-dashed border-brand/30 p-8 text-center text-muted">
          <Bell size={28} className="mx-auto mb-2 text-brand" />Nothing new.
        </p>
      )}
      <div className="grid gap-3 md:grid-cols-2">
        {items.map((n) => (
          <Link key={n.text + n.to} to={n.to} className={`${card} flex items-center gap-3 font-bold transition hover:border-brand`}>
            <span className="min-w-0 flex-1">{n.text}</span>
            <ChevronRight size={18} className="shrink-0 text-muted" />
          </Link>
        ))}
      </div>
    </div>
  )
}
