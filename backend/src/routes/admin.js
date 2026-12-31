import { Router } from 'express'
import { z } from 'zod'
import { supabase } from '../config/supabase.js'
import { requireAuth } from '../middleware/requireAuth.js'
import { logAction } from '../lib/log.js'

const router = Router()
router.use(requireAuth, (req, res, next) =>
  req.profile.role === 'admin' ? next() : res.status(403).json({ error: 'Admins only' }))
const check = ({ data, error }) => { if (error) throw error; return data }

// Emails live in Supabase Auth, not in the profiles table
async function emails() {
  const found = new Map()
  for (let page = 1; ; page++) {
    const { users } = check(await supabase.auth.admin.listUsers({ page, perPage: 1000 }))
    users.forEach((u) => found.set(u.id, u.email))
    if (users.length < 1000) return found
  }
}

const reportColumns = 'id, reason, target_type, target_id, reporter_id, status, created_at'

router.get('/', async (req, res) => {
  const [accounts, requests, reports, resolved, drives, email, actions] = await Promise.all([
    supabase.from('profiles').select('id, full_name, role, status, created_at, facilities(name)').order('created_at', { ascending: false }),
    supabase.from('blood_requests').select('id, status, blood_group, bags, facility_name, needed_by, donate_at, place_address, instructions, route, requester:profiles!blood_requests_requester_id_fkey(role, full_name), request_responses(donor_id, status)').order('needed_by'),
    supabase.from('reports').select(reportColumns).eq('status', 'new').order('created_at', { ascending: false }),
    supabase.from('reports').select(reportColumns).eq('status', 'resolved').order('created_at', { ascending: false }).limit(50),
    supabase.from('drives').select('id').gte('ends_at', new Date().toISOString()),
    emails(),
    supabase.from('admin_actions').select('id, admin_id, action, target_id, target_name, reason, created_at').order('created_at', { ascending: false }).limit(200),
  ])
  const people = check(accounts).map((a) => ({ ...a, email: email.get(a.id) ?? null }))
  const names = new Map(people.map((a) => [a.id, a.full_name]))
  const withReporter = (rows) => rows.map(({ reporter_id, ...r }) => ({ ...r, reporter: names.get(reporter_id) ?? 'Unknown' }))
  res.json({
    accounts: people,
    requests: check(requests).map(({ request_responses: answers, ...r }) => ({
      ...r,
      responders: (answers ?? []).map((a) => ({ name: names.get(a.donor_id) ?? 'Unknown', status: a.status })),
    })),
    reports: withReporter(check(reports)), // only new ones, the menu badge counts these
    resolved: withReporter(check(resolved)),
    drives: check(drives).length,
    // Empty until 003_admin_log.sql has been run
    log: (actions.data ?? []).map(({ admin_id, ...a }) => ({ ...a, admin: names.get(admin_id) ?? 'Unknown' })),
  })
})

router.post('/accounts/:id', async (req, res) => {
  const { status, reason } = z.object({ status: z.enum(['active', 'suspended']), reason: z.string().trim().max(300).optional() }).parse(req.body)
  if (status === 'suspended' && !reason) return res.status(400).json({ error: 'Type a reason' })
  if (req.params.id === req.profile.id) return res.status(400).json({ error: 'You cannot change your own account' })
  const target = check(await supabase.from('profiles').select('role, full_name').eq('id', req.params.id).maybeSingle())
  if (!target) return res.status(404).json({ error: 'Account not found' })
  if (target.role === 'admin') return res.status(403).json({ error: 'You cannot change another admin' })
  check(await supabase.from('profiles').update({ status }).eq('id', req.params.id))
  await logAction(req.profile, status === 'active' ? 'Activated account' : 'Suspended account', req.params.id, target.full_name, reason)
  res.json({ ok: true })
})

router.post('/reports/:id', async (req, res) => {
  check(await supabase.from('reports').update({ status: 'resolved' }).eq('id', req.params.id))
  await logAction(req.profile, 'Resolved report', req.params.id, 'Safety report')
  res.json({ ok: true })
})

export default router
