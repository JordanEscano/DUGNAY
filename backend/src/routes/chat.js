import { Router } from 'express'
import { z } from 'zod'
import { supabase } from '../config/supabase.js'
import { requireAuth } from '../middleware/requireAuth.js'

const router = Router()
router.use(requireAuth)

const check = ({ data, error }) => { if (error) throw error; return data }
const mine = (id) => `user_one.eq.${id},user_two.eq.${id}`
const short = (name) => { const [first, ...rest] = name.split(' '); return rest.length ? `${first} ${rest.at(-1)[0]}.` : first }

export async function openChat(a, b, request_id = null) {
  const [user_one, user_two] = [a, b].sort()
  // One chat for each pair of people. A newer request replaces the one shown at the top of the chat.
  return check(await supabase.from('conversations')
    .upsert({ user_one, user_two, ...(request_id && { request_id }) }, { onConflict: 'user_one,user_two' })
    .select('id').single())
}

// True if either person has blocked the other
export async function blockedBetween(a, b) {
  const rows = check(await supabase.from('blocks').select('blocker_id')
    .or(`and(blocker_id.eq.${a},blocked_id.eq.${b}),and(blocker_id.eq.${b},blocked_id.eq.${a})`))
  return rows.length > 0
}

// The other person in a chat I belong to
async function partner(req) {
  const me = req.profile.id
  const c = check(await supabase.from('conversations').select('user_one, user_two').eq('id', req.params.id).or(mine(me)).single())
  return c.user_one === me ? c.user_two : c.user_one
}

// The request to show on a chat, or nothing once it is finished.
// Finished means the request is closed, or the donor in this chat is no longer coming.
function currentRequest({ user_one, user_two, blood_requests: request }) {
  if (!request) return null
  const { status, request_responses, ...shown } = request
  const closed = !['pending_review', 'verified', 'receiving_responses'].includes(status) || new Date(shown.needed_by) < new Date()
  const donorDone = request_responses.some((x) => [user_one, user_two].includes(x.donor_id) && x.status !== 'accepted')
  return closed || donorDone ? null : shown
}

router.get('/', async (req, res) => {
  const me = req.profile.id
  const rows = check(await supabase.from('conversations')
    .select('id, user_one, user_two, blood_requests(id, blood_group, facility_name, bags, needed_by, status, request_responses(donor_id, status)), one:profiles!conversations_user_one_fkey(full_name, role), two:profiles!conversations_user_two_fkey(full_name, role), messages(body, created_at, sender_id)')
    .or(mine(me))
    .order('created_at', { referencedTable: 'messages', ascending: false })
    .limit(1, { referencedTable: 'messages' }))
  const unread = rows.length ? check(await supabase.from('messages').select('conversation_id')
    .in('conversation_id', rows.map((r) => r.id)).neq('sender_id', me).is('read_at', null)) : []
  res.json(rows.map((r) => {
    const other = r.user_one === me ? r.two : r.one
    const last = r.messages[0]
    return {
      id: r.id, name: short(other.full_name), role: other.role, request: currentRequest(r),
      last: last?.body, last_at: last?.created_at, last_mine: last?.sender_id === me,
      unread: unread.filter((m) => m.conversation_id === r.id).length,
    }
  }).sort((a, b) => (b.last_at ?? '').localeCompare(a.last_at ?? '')))
})

router.post('/', async (req, res) => {
  const { donor_id } = z.object({ donor_id: z.uuid() }).parse(req.body)
  check(await supabase.from('donor_profiles').select('user_id').eq('user_id', donor_id).neq('availability', 'unavailable').single())
  if (await blockedBetween(req.profile.id, donor_id)) return res.status(403).json({ error: 'You cannot message this person' })
  res.json(await openChat(req.profile.id, donor_id))
})

router.post('/:id/messages', async (req, res) => {
  const { body } = z.object({ body: z.string().trim().min(1).max(1000) }).parse(req.body)
  const me = req.profile.id
  const other = await partner(req)
  if (await blockedBetween(me, other)) return res.status(403).json({ error: 'You cannot send messages in this chat' })
  res.json(check(await supabase.from('messages').insert({ conversation_id: req.params.id, sender_id: me, body }).select().single()))
})

router.post('/:id/read', async (req, res) => {
  await partner(req)
  check(await supabase.from('messages').update({ read_at: new Date().toISOString() })
    .eq('conversation_id', req.params.id).neq('sender_id', req.profile.id).is('read_at', null))
  res.json({ ok: true })
})

router.post('/:id/block', async (req, res) => {
  check(await supabase.from('blocks').upsert({ blocker_id: req.profile.id, blocked_id: await partner(req) }))
  res.json({ ok: true })
})

router.post('/:id/report', async (req, res) => {
  const { reason } = z.object({ reason: z.string().trim().min(3, 'Describe the problem').max(500) }).parse(req.body)
  check(await supabase.from('reports').insert({ reporter_id: req.profile.id, target_type: 'account', target_id: await partner(req), reason }))
  res.json({ ok: true })
})

export default router