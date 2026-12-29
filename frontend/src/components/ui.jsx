import { ChevronLeft } from 'lucide-react'
import { useNavigate } from 'react-router'

// Shared look for the donor and requester pages, so every page lines up the same way
export const page = 'mx-auto w-full max-w-6xl space-y-6 p-4 lg:p-8'
export const card = 'rounded-3xl border border-brand/15 bg-white p-5'
export const iconButton = 'grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border border-brand/20 bg-white'
export const primaryPill = 'flex shrink-0 items-center gap-2 rounded-full bg-brand px-5 py-3 font-bold text-white shadow-lg'

// Title row for a page: optional back button (true = browser back, or a path), title, a line under it, and an action on the right
export function PageHeader({ title, subtitle, back, action }) {
  const navigate = useNavigate()
  return (
    <header className="flex flex-wrap items-center gap-4">
      {back && (
        <button type="button" aria-label="Back" onClick={() => (back === true ? navigate(-1) : navigate(back))} className={iconButton}>
          <ChevronLeft size={22} />
        </button>
      )}
      <div className="min-w-0 flex-1">
        <h1 className="text-4xl leading-none">{title}</h1>
        {subtitle && <p className="mt-2 text-muted">{subtitle}</p>}
      </div>
      {action}
    </header>
  )
}
