import { Router } from 'express'
import { z } from 'zod'
import { supabase } from '../config/supabase.js'
import { requireAuth } from '../middleware/requireAuth.js'

const router = Router()
router.use(requireAuth, (req, res, next) =>
  req.profile.role === 'admin' ? next() : res.status(403).json({ error: 'Admins only' }))
const check = ({ data, error }) => { if (error) throw error; return data }

router.get('/', async (req, res) => {
  const [accounts, requests, reports, drives] = await Promise.all([
    supabase.from('profiles').select('id, full_name, role, status, facilities(name)').order('created_at', { ascending: false }),
    supabase.from('blood_requests').select('id, status, blood_group, bags, facility_name, needed_by, requester:profiles!blood_requests_requester_id_fkey(role)').order('needed_by'),
    supabase.from('reports').select('id, reason, target_type, target_id, created_at').eq('status', 'new').order('created_at', { ascending: false }),
    supabase.from('drives').select('id').gte('ends_at', new Date().toISOString()),
  ])
  res.json({ accounts: check(accounts), requests: check(requests), reports: check(reports), drives: check(drives).length })
})

router.post('/accounts/:id', async (req, res) => {
  const { status } = z.object({ status: z.enum(['active', 'suspended']) }).parse(req.body)
  if (req.params.id === req.profile.id) return res.status(400).json({ error: 'You cannot change your own account' })
  check(await supabase.from('profiles').update({ status }).eq('id', req.params.id))
  res.json({ ok: true })
})

router.post('/reports/:id', async (req, res) => {
  check(await supabase.from('reports').update({ status: 'resolved' }).eq('id', req.params.id))
  res.json({ ok: true })
})

export default router
