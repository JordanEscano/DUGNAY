import { Router } from 'express'
import { supabase } from '../config/supabase.js'
import { requireAuth } from '../middleware/requireAuth.js'

const router = Router()
const check = ({ data, error }) => { if (error) throw error; return data }
const when = (d) => new Date(d).toLocaleString('en-PH', { timeZone: 'Asia/Manila', weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })

router.get('/', requireAuth, async (req, res) => {
  const me = req.profile.id
  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Manila' })
  const chats = check(await supabase.from('conversations').select('id').or(`user_one.eq.${me},user_two.eq.${me}`))
  const unread = check(await supabase.from('messages').select('id')
    .in('conversation_id', chats.map((c) => c.id)).neq('sender_id', me).is('read_at', null)).length
  const mine = check(await supabase.from('blood_requests').select('id, blood_group, request_responses(donor_id, status)')
    .eq('requester_id', me).eq('status', 'receiving_responses'))
  const due = check(await supabase.from('reminders').select('remind_on').eq('donor_id', me).eq('enabled', true).lte('remind_on', today))

  // Donations this donor said yes to, within the next 48 hours
  const yes = check(await supabase.from('request_responses').select('request_id').eq('donor_id', me).eq('status', 'accepted'))
  const now = new Date()
  const soon = yes.length ? check(await supabase.from('blood_requests').select('id, facility_name, donate_at')
    .in('id', yes.map((y) => y.request_id))
    .gte('donate_at', now.toISOString())
    .lte('donate_at', new Date(now.getTime() + 48 * 36e5).toISOString())) : []

  const items = [
    ...(unread ? [{ text: `Unread messages: ${unread}`, to: '/messages' }] : []),
    ...soon.map((r) => ({ text: `Donation at ${r.facility_name}: ${when(r.donate_at)}`, to: '/home' })),
    ...mine.map((r) => ({
      text: `${r.blood_group} request, donors coming: ${r.request_responses.filter((x) => x.status === 'accepted').length}`,
      to: `/requests/${r.id}`,
    })),
    ...due.map((r) => ({ text: `Your follow-up reminder is due (${r.remind_on})`, to: '/profile' })),
  ]
  res.json({ unread, items })
})

export default router
