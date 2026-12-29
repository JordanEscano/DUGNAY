import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router'
import { ChevronLeft, EllipsisVertical, Lock, MessageCircle, Search, SendHorizontal } from 'lucide-react'
import { api } from '../../lib/api'
import { supabase } from '../../lib/supabaseClient'
import { useAuth } from '../auth/AuthContext'

const quick = ["I'm on my way", 'What time exactly?', "I'm running late"]
const chip = 'shrink-0 cursor-pointer rounded-full border border-brand bg-white px-4 py-2 text-sm font-bold text-brand'

const clock = (d) => new Date(d).toLocaleTimeString('en-PH', { hour: 'numeric', minute: '2-digit' })
const dayName = (d) => {
  const days = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(d).setHours(0, 0, 0, 0)) / 864e5)
  if (days === 0) return 'Today'
  if (days === 1) return 'Yesterday'
  return new Date(d).toLocaleDateString('en-PH', { weekday: 'short', month: 'short', day: 'numeric' })
}
const when = (d) => (dayName(d) === 'Today' ? clock(d) : dayName(d))
const Avatar = ({ name }) => <span className="grid size-12 shrink-0 place-items-center rounded-full bg-brand text-lg font-bold text-white">{name?.[0]}</span>

// base and requestPath let each section (donor/requester or facility) keep its own links
export default function Messages({ base = '/messages', requestPath = '/requests' } = {}) {
  const { id } = useParams()
  const [chats, setChats] = useState(null)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [onlyUnread, setOnlyUnread] = useState(false)
  const load = () => api('/chats').then(setChats).catch((e) => setError(e.message))
  useEffect(() => {
    load()
    const timer = setInterval(load, 15000)
    return () => clearInterval(timer)
  }, [id])

  const unread = (c) => (c.id === id ? 0 : c.unread ?? 0)
  const shown = chats?.filter((c) => c.name.toLowerCase().includes(search.toLowerCase()) && (!onlyUnread || unread(c)))

  return (
    <div className="flex h-[calc(100dvh-4.5rem)] max-md:-mb-6 md:h-[calc(100dvh-4rem)]">
      <aside className={`w-full flex-col border-brand/15 lg:flex lg:border-r lg:w-96 lg:shrink-0 ${id ? 'hidden' : 'flex'}`}>
        <div className="space-y-3 p-4">
          <h1 className="text-4xl">Messages</h1>
          <label className="flex items-center gap-2 rounded-full border border-stone-300 bg-white px-4 py-2">
            <Search size={18} className="text-muted" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search names" aria-label="Search names" className="min-w-0 flex-1 outline-none" />
          </label>
          <div className="flex gap-2">
            {[[false, 'All'], [true, 'Unread']].map(([value, label]) => <button key={label} aria-pressed={onlyUnread === value} onClick={() => setOnlyUnread(value)} className={`cursor-pointer rounded-full px-4 py-1 text-sm font-bold ${onlyUnread === value ? 'bg-brand text-white' : 'bg-brand-soft'}`}>{label}</button>)}
          </div>
        </div>
        <div className="flex-1 space-y-2 overflow-y-auto px-4 pb-4">
          {error && <p className="p-3 text-brand">{error}</p>}
          {!chats && !error && <p className="p-3 text-muted">Loading…</p>}
          {chats?.length === 0 && <p className="p-3 text-muted">No chats yet. They start when a donor responds or you message a donor on the map.</p>}
          {chats?.length > 0 && !shown.length && <p className="p-3 text-muted">No chats match.</p>}
          {shown?.map((c) => (
            <Link key={c.id} to={`${base}/${c.id}`} className={`flex gap-3 rounded-2xl border border-brand/15 p-3 ${c.id === id ? 'bg-brand-soft' : 'bg-white'}`}>
              <Avatar name={c.name} />
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline gap-2"><b className="flex-1 truncate">{c.name}</b>{c.last_at && <small className={unread(c) ? 'font-bold text-brand' : 'text-muted'}>{when(c.last_at)}</small>}</span>
                {c.request && <span className="text-xs font-bold text-brand">{c.request.blood_group} request · {c.request.facility_name}</span>}
                <span className="flex items-center gap-2">
                  <span className={`flex-1 truncate text-sm ${unread(c) ? 'font-bold' : 'text-muted'}`}>{c.last ? `${c.last_mine ? 'You: ' : ''}${c.last}` : 'No messages yet'}</span>
                  {unread(c) > 0 && <span className="rounded-full bg-brand px-2 text-xs font-bold text-white">{unread(c)}</span>}
                </span>
              </span>
            </Link>
          ))}
        </div>
      </aside>
      {id ? <Conversation key={id} id={id} info={chats?.find((c) => c.id === id)} base={base} requestPath={requestPath} /> : (
        <div className="hidden flex-1 place-content-center justify-items-center gap-2 text-muted lg:grid"><MessageCircle size={48} className="text-brand" /><b>Select a chat</b><p>Phone numbers stay private.</p></div>
      )}
    </div>
  )
}

export const Chat = Messages

function Conversation({ id, info, base, requestPath }) {
  const { profile } = useAuth()
  const [messages, setMessages] = useState([])
  const [text, setText] = useState('')
  const [notice, setNotice] = useState('')
  const end = useRef(null)

  useEffect(() => {
    const load = () => supabase.from('messages').select('*').eq('conversation_id', id).order('created_at')
      .then(({ data }) => { setMessages(data ?? []); api(`/chats/${id}/read`, {}).catch(() => {}) })
    load()
    const channel = supabase.channel(`chat-${id}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'messages', filter: `conversation_id=eq.${id}` }, load)
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [id])

  useEffect(() => { end.current?.scrollIntoView() }, [messages])

  async function send(body) {
    if (!body.trim()) return
    try {
      const row = await api(`/chats/${id}/messages`, { body })
      setMessages((list) => (list.some((m) => m.id === row.id) ? list : [...list, row]))
      setText('')
    } catch (e) {
      setNotice(e.message)
    }
  }

  const act = (path, body, done) => api(`/chats/${id}/${path}`, body).then(() => setNotice(done)).catch((e) => setNotice(e.message))
  const report = () => { const reason = window.prompt('What is the problem?'); if (reason) act('report', { reason }, 'Report sent') }
  const block = () => { if (window.confirm('Block this person?')) act('block', {}, 'Blocked') }

  const lastMine = messages.findLast((m) => m.sender_id === profile.id)
  const request = info?.request

  return (
    <div className="flex min-w-0 flex-1 flex-col">
      <header className="flex items-center gap-3 border-b border-brand/15 bg-white p-4">
        <Link to={base} aria-label="Back" className="lg:hidden"><ChevronLeft /></Link>
        <Avatar name={info?.name} />
        <p className="min-w-0 flex-1"><b className="block truncate">{info?.name}</b><span className="text-sm text-muted capitalize">{info?.role}</span></p>
        <details className="relative">
          <summary aria-label="Chat options" className="cursor-pointer list-none"><EllipsisVertical /></summary>
          <div className="absolute right-0 z-10 w-32 space-y-3 rounded-xl border border-brand/15 bg-white p-3 shadow-lg">
            <button onClick={report} className="block cursor-pointer">Report</button>
            <button onClick={block} className="block cursor-pointer text-brand">Block</button>
          </div>
        </details>
      </header>
      <p className="flex items-center justify-center gap-2 bg-brand-soft p-2 text-sm font-bold"><Lock size={14} className="text-brand" />Private chat · phone numbers stay hidden</p>
      {request && (
        <Link to={`${requestPath}/${request.id}`} className="mx-4 mt-3 flex items-center gap-3 rounded-2xl border border-brand/15 bg-white p-3">
          <span className="grid size-10 place-items-center rounded-full bg-brand font-display text-lg text-white">{request.blood_group}</span>
          <span className="min-w-0 flex-1 text-sm"><b className="block">{request.bags && `${request.bags} bag${request.bags > 1 ? 's' : ''} · `}{request.facility_name}</b>{request.needed_by && `Needed ${dayName(request.needed_by)}`}</span>
          <span className="text-sm font-bold text-brand">View</span>
        </Link>
      )}
      <div className="flex-1 space-y-2 overflow-y-auto p-4">
        {!messages.length && <p className="py-8 text-center text-muted">No messages yet. Say hello.</p>}
        {messages.map((m, i) => {
          const own = m.sender_id === profile.id
          return (
            <div key={m.id} className={own ? 'text-right' : ''}>
              {(!i || dayName(m.created_at) !== dayName(messages[i - 1].created_at)) && <p className="py-2 text-center text-xs font-bold text-muted">{dayName(m.created_at)}</p>}
              <p className={`inline-block max-w-[80%] rounded-2xl px-4 py-2 text-left break-words ${own ? 'rounded-br-sm bg-brand text-white' : 'rounded-bl-sm border border-brand/15 bg-white'}`}>{m.body}</p>
              <small className="block text-muted">{clock(m.created_at)}{m === lastMine && (m.read_at ? ' · Seen' : ' · Sent')}</small>
            </div>
          )
        })}
        <div ref={end} />
      </div>
      {notice && <p role="status" className="px-4 text-brand">{notice}</p>}
      <div className="flex gap-2 overflow-x-auto px-4">
        {quick.map((q) => <button key={q} onClick={() => send(q)} className={chip}>{q}</button>)}
      </div>
      <form onSubmit={(e) => { e.preventDefault(); send(text) }} className="flex gap-2 p-4">
        <input value={text} onChange={(e) => setText(e.target.value)} maxLength={1000} placeholder="Type a message…" aria-label="Message" className="field" />
        <button disabled={!text.trim()} aria-label="Send" className="grid size-14 shrink-0 cursor-pointer place-items-center rounded-full bg-brand text-white shadow-lg disabled:opacity-50"><SendHorizontal /></button>
      </form>
    </div>
  )
}