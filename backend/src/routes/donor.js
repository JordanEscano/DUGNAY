import { Router } from 'express'
import { z } from 'zod'
import { supabase } from '../config/supabase.js'
import { requireAuth } from '../middleware/requireAuth.js'

const router = Router()
router.use(requireAuth, (req, res, next) =>
  req.profile.role === 'donor' ? next() : res.status(403).json({ error: 'Donors only' }))

const check = ({ data, error }) => { if (error) throw error; return data }
const time = z.string().regex(/^\d\d:\d\d(:\d\d)?$/).nullable()

const settings = z.object({
  availability: z.enum(['available', 'unavailable', 'temporarily_unavailable']),
  contact_days: z.array(z.number().int().min(1).max(7)).max(7),
  contact_start: time,
  contact_end: time,
  area: z.string().trim().max(80).nullable(),
  approx_lat: z.number().min(-90).max(90).nullable(),
  approx_lng: z.number().min(-180).max(180).nullable(),
})

router.get('/', async (req, res) => {
  const id = req.profile.id
  const [donor, records, reminder] = await Promise.all([
    supabase.from('donor_profiles').select('*').eq('user_id', id).single(),
    supabase.from('donation_records').select('*').eq('donor_id', id).order('donated_on', { ascending: false }),
    supabase.from('reminders').select('*').eq('donor_id', id).limit(1).maybeSingle(),
  ])
  res.json({ ...check(donor), records: check(records), reminder: check(reminder) })
})

router.post('/', async (req, res) => {
  const data = settings.parse(req.body)
  check(await supabase.from('donor_profiles')
    .update({ ...data, updated_at: new Date().toISOString() }).eq('user_id', req.profile.id))
  res.json({ ok: true })
})

// Donation appointments this donor said yes to (from 12 hours ago onward)
router.get('/appointments', async (req, res) => {
  const me = req.profile.id
  const accepted = check(await supabase.from('request_responses').select('request_id')
    .eq('donor_id', me).eq('status', 'accepted'))
  if (!accepted.length) return res.json([])
  const requests = check(await supabase.from('blood_requests')
    .select('id, blood_group, bags, facility_name, place_address, instructions, donate_at, needed_by, status')
    .in('id', accepted.map((a) => a.request_id)))
  const since = Date.now() - 12 * 36e5
  const when = (r) => new Date(r.donate_at ?? r.needed_by)
  res.json(requests
    .filter((r) => r.status !== 'cancelled' && when(r) >= since)
    .sort((a, b) => when(a) - when(b)))
})

router.post('/records', async (req, res) => {
  const data = z.object({
    donated_on: z.iso.date('Choose the date'),
    place: z.string().trim().min(2, 'Enter the place'),
  }).parse(req.body)
  check(await supabase.from('donation_records').insert({ ...data, donor_id: req.profile.id }))
  res.status(201).json({ ok: true })
})

router.post('/reminder', async (req, res) => {
  const data = z.object({ remind_on: z.iso.date(), enabled: z.boolean() }).parse(req.body)
  check(await supabase.from('reminders').delete().eq('donor_id', req.profile.id))
  check(await supabase.from('reminders').insert({ ...data, donor_id: req.profile.id }))
  res.json({ ok: true })
})

export default router
